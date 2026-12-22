// Each original scene assumed it owned the document. Dynamic CSS stays cached
// after an import, so scope selectors without raising their specificity.
const shared = {
  'engineering/bridge.css': ['portfolio', 'express', 'technical'],
  'perspective/perspective-menu.css': ['express', 'technical'],
  'perspective/site-header.css': ['portfolio', 'final'],
  'perspective/directory.css': ['portfolio', 'final'],
  'engineering/ChapterLink.css': ['ops', 'card', 'grid', 'star', 'orch', 'museum', 'final'],
  'experiment.css': ['grid', 'orch'],
  'card/district.css': ['card', 'grid', 'orch', 'star'],
  'card/graph.css': ['card','star'],
  'museum/overview.css': ['technical'],
  'final/express.css': ['express'],
}
export default {
  plugins: [{
    postcssPlugin: 'scene-isolation',
    Once(root, {result}) {
      if (result.opts.from?.endsWith('.module.css')) return
      const file = result.opts.from?.replaceAll('\\', '/').split('/src/')[1]
      if (!file || file === 'shell.css' || file === 'fonts.css') return
      const dir = file.includes('/') ? file.split('/')[0] : 'hub'
      const business = result.opts.from.includes('/business/')
      // The public B-AI landing and its portfolio case study mount the same UI.
      const sharedBai = dir === 'bai' || file.startsWith('components/bai-day/')
      const scenes = sharedBai ? ['portfolio','bai'] : shared[file] ?? [business || dir === 'perspective' || dir === 'engineering' ? 'portfolio' : dir]
      const scope = ':where(' + scenes.map(id => '[data-scene="' + id + '"]').join(',') + ')'
      root.walkRules(rule => {
        if (rule.parent.type === 'atrule' && rule.parent.name.endsWith('keyframes')) return
        if (rule.parent.type === 'rule') return
        rule.selectors = rule.selectors.map(s => /^(html|:root)\b/.test(s)
          ? s.replace(/^(html|:root)/, '$1' + scope)
          : scope + ' ' + s)
      })
    }
  }]
}
