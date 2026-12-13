"""Audit a local production preview over HTTP. Usage: python tests/seo-http.py --origin http://127.0.0.1:3000"""
import argparse
import http.client
import re
import io
import zipfile
import xml.etree.ElementTree as ET
from urllib.parse import urlsplit, urljoin
from urllib.robotparser import RobotFileParser
from concurrent.futures import ThreadPoolExecutor
from collections import Counter, defaultdict
from lxml import html

p=argparse.ArgumentParser(description=__doc__)
p.add_argument('--origin',default='http://127.0.0.1:3000')
args=p.parse_args()
origin=urlsplit(args.origin)
if origin.scheme!='http' or origin.hostname not in ['127.0.0.1','localhost','::1'] or origin.path not in ('','/'):
    p.error('--origin must be a local HTTP origin')
public='https://bernecki.dev'
issues=[]
checks=Counter()

def check(test, name, url, detail=''):
    if test:
        checks[name]+=1
    else:
        issues.append(' '.join([name,url,str(detail)]))

def get(url):
    # All requests go to the preview origin only, even when hrefs are absolute. No redirects followed.
    target=urlsplit(url)
    route=(target.path or '/')+('?' + target.query if target.query else '')
    if not route.startswith('/') or route.startswith('//'):
        raise ValueError(url)
    c=http.client.HTTPConnection(origin.hostname,origin.port or 80,timeout=24)
    try:
        c.request('GET',route,headers={'User-Agent':'LocalMigrationCheck/1.0'})
        r=c.getresponse()
        return r.status,r.headers,r.read()
    finally:
        c.close()

def must(url, mime):
    code,headers,data=get(url)
    check(code==200, "HTTP_200",url,code)
    check(headers.get_content_type().startswith(mime), "content_type",url,headers.get_content_type())
    return headers,data

def checkmeta(url,headers):
    val=', '.join(headers.get_all('X-Robots-Tag',[]))
    check(not re.search(r'\b(?:none|noindex|nofollow)\b',val,re.I),'robots_header',url,val)

_,rdata=must('/robots.txt','text/plain')
robot=RobotFileParser()
robot.parse(rdata.decode().splitlines())
check(public+'/sitemap.xml' in (robot.site_maps() or []),'robots_sitemap','/robots.txt')
sheaders,sdata=must('/sitemap.xml','application/xml')
checkmeta('/sitemap.xml',sheaders)
sitemap=[v.text for v in ET.fromstring(sdata).findall('.//{*}loc')]
check(len(sitemap)==len(set(sitemap))==295,'295_distinct_sitemap_urls','/sitemap.xml',len(sitemap))
files=defaultdict(set)
imgs=Counter()
pages={}
def inspect(url):
    try:
        headers,data=must(url,'text/html')
        checkmeta(url,headers)
        check(url.startswith(public+'/'),'origin',url)
        check(robot.can_fetch("Googlebot",url),'permitted_by_robots',url)
        root=html.fromstring(data.decode())
        canonical=root.xpath('//head/link[@rel="canonical"]/@href')
        check(canonical==[url],'canonical',url,canonical)
        tags=','.join(root.xpath('//head/meta[@name="robots" or @name="googlebot"]/@content'))
        check(not re.search(r'\b(?:none|noindex|nofollow)\b',tags,re.I),'robots_html',url,tags)
        check(not root.xpath('//head/meta[@http-equiv="refresh"]'),'no_meta_refresh',url)
        og=root.xpath('//head/meta[@property="og:image"]/@content')
        tw=root.xpath('//head/meta[@name="twitter:image"]/@content')
        check(len(og)==1,'og_image_single',url,og)
        check(all(value.startswith(public+'/') for value in og+tw),'absolute_share_images',url,og+tw)
        downloads={a for a in root.xpath('//body//a/@href') if a.endswith('.xlsx')}
        return (url,og+tw,downloads)
    except Exception as e:
        issues.append(f'Failed to parse {url}: {e}')
        return (url,[],[])
with ThreadPoolExecutor(max_workers=5) as pool:
    for url,images,downloads in pool.map(inspect,sitemap):
        for f in downloads:
            files[urljoin(url,f)].add(url)
        imgs.update(set(images))

for source,dest in [('/realizacje','/case-studies'),('/zewnetrzny-dyrektor','/partner-w-rozwoju-biznesu'),('/static','/'),('/b-crm-case-study','/case-studies/b-crm')]:
    code,h,_=get(source)
    target=h.get('Location')
    check(code==308 and target==dest,'redirect_308',source,(code,target))
    check(get(dest)[0]==200,'redirect_target_200',dest)
check(get('/nieistniejacy-test-migracji-bernecki-20261213')[0]==404,'real_404','missing')
for url in sorted(set(imgs)|{public+'/opengraph-image?hero=20261108-01',public+'/opengraph-image'}):
    headers,data=must(url,'image/')
    valid=data.startswith((b'\x89PNG\r\n\x1a\n',b'\xff\xd8\xff')) or data[0:4]==b'RIFF' and data[8:12]==b'WEBP'
    check(valid,'image_signature',url)
    if 'opengraph-image' in url:
        print(url,headers.get_content_type(),len(data),'bytes, references',imgs[url])

for f in ['/materialy/automation-payback.xlsx','/materialy/zwrot-z-automatyzacji.xlsx']:
    check(bool(files.get(public+f)),'workbook_link',f)
for f,refs in files.items():
    h,data=must(f,'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
    try:
        with zipfile.ZipFile(io.BytesIO(data)) as book:
            ok='xl/workbook.xml' in book.namelist() and book.testzip() is None
            formulas=sum(len(ET.fromstring(book.read(n)).findall('.//{*}f')) for n in book.namelist() if re.match(r'^xl/worksheets/sheet[0-9]+\.xml$',n))
            check(ok and formulas>0,'workbook_integrity',f)
        print(f, sorted(refs),len(data),'bytes', formulas,'formulas')
    except Exception as e:
        issues.append(f'{f} invalid XLSX {e}')
print(len(sitemap),'sitemap pages,',len(imgs),'different image URLs,',len(files),'workbooks')
print('Passed:',dict(checks))
for item in issues[:20]:print('FAIL',item)
print('Issues:',len(issues))
raise SystemExit(1 if issues else 0)
