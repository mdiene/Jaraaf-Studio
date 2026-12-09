#!/usr/bin/env node
// Garde unique de Tabax (K29b, trousse 0.22) : crochet PreToolUse (Write, Edit, MultiEdit, NotebookEdit, Bash, PowerShell).
// Remplace guard-protected.ps1, docs/agents/hooks/perimetre.mjs et .claude/hooks/garde-perimetre.mjs, avec leurs refus.
// Code 0 = passe ; code 2 + message sur stderr = refus. Fermé en cas de panne. À déclarer avec "onFailure": "block".
// Lit à côté de lui (posés par refresh) : noyau.json, agents.json, perimetres.json (facultatif) ;
// dans le dépôt : .scratch/protected-paths.txt, .scratch/scratch.config.json, .claude/hooks/proprietes.json (facultatif).
// Dérogation SCRATCH_ALLOW_PROTECTED=1 (posée par Moussa) : chemins protégés seulement, jamais le noyau ni les périmètres.
import { existsSync, mkdirSync, readFileSync, realpathSync, renameSync, statSync, unlinkSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ICI = path.dirname(fileURLToPath(import.meta.url))
const ECRITURE = ['Write', 'Edit', 'MultiEdit', 'NotebookEdit']
const COMMANDE = ['Bash', 'PowerShell', 'Monitor']

class Refus extends Error {}
const refuser = m => { throw new Refus(m) }

const lireJson = f => JSON.parse(readFileSync(f, 'utf8').replace(/^﻿/, ''))
const lireSi = f => (existsSync(f) ? lireJson(f) : null)
const slash = p => p.replace(/\\/g, '/').replace(/\/+$/, '')
// chemin absolu tel que Windows l'écrira : points et espaces de fin de segment retirés
const absolu = (cwd, p) => slash(path.resolve(cwd, p)).split('/').map(s => s.replace(/(?<=[^. ])[. ]+$/, '')).join('/')
// règle écrite pour .NET : le préfixe (?i) ou (?is) devient un drapeau JavaScript ; insensible à la casse comme -match
const regle = r => {
  const m = /^\(\?([is]+)\)/.exec(r)
  return new RegExp(m ? r.slice(m[0].length) : r, 'i' + (m && m[1].includes('s') ? 's' : ''))
}
const glob = g => new RegExp('^' + slash(g.trim()).replace(/[.+^${}()|[\]\\?]/g, '\\$&')
  .replace(/\*\*\//g, '\0').replace(/\*\*/g, '\x01').replace(/\*/g, '[^/]*')
  .replace(/\0/g, '(.*/)?').replace(/\x01/g, '.*') + '$', 'i')

function git(dir, ...args) {
  try { return execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim() } catch { return '' }
}

function depot(dir, projet, cache) {
  let d = dir
  while (!existsSync(d) && path.dirname(d) !== d) d = path.dirname(d)
  if (!existsSync(d) || !statSync(d).isDirectory()) d = projet
  if (cache.has(d)) return cache.get(d)
  let top = git(d, 'rev-parse', '--show-toplevel')
  const commun = top ? git(d, 'rev-parse', '--path-format=absolute', '--git-common-dir') : ''
  top = slash(path.resolve(top || projet))
  const principal = commun ? slash(path.resolve(commun)).replace(/\/\.git$/, '') : top
  const liste = [`${principal}/.scratch/protected-paths.txt`, `${top}/.scratch/protected-paths.txt`].find(existsSync)
  const motifs = liste ? readFileSync(liste, 'utf8').replace(/^﻿/, '').split(/\r?\n/).map(s => s.trim()).filter(s => s && !s.startsWith('#')) : []
  const fcfg = [`${top}/.scratch/scratch.config.json`, `${principal}/.scratch/scratch.config.json`].find(existsSync)
  let cfg = null
  if (fcfg) { try { cfg = lireJson(fcfg) } catch { } }
  const info = { top, principal, motifs, cfg }
  cache.set(d, info)
  return info
}

const sous = (abs, racine) => abs.toLowerCase().startsWith(racine.toLowerCase() + '/')

function estTest(rel, cfg) {
  if (/^\.(scratch|claude)\//i.test(rel)) return false
  const globs = cfg?.lot?.tests_globs?.length ? cfg.lot.tests_globs
    : ['**/test/**', '**/tests/**', '**/__tests__/**', '**/e2e/**', '**/*.test.*', '**/*.spec.*', '**/*_test.*', '**/test_*.py', '**/scripts/test-*']
  return [globs].flat().some(g => glob(String(g)).test(rel))
}

// « ## Tests modifiés » de la spécification du lot courant (branche lot/<lot>)
function testsListes(info) {
  const m = /^lot\/(.+)$/.exec(git(info.top, 'branch', '--show-current'))
  if (!m) return []
  const spec = `${info.top}/${info.cfg?.lot?.spec_dir || 'docs/specs'}/${m[1]}.md`
  if (!existsSync(spec)) return []
  const items = []
  let dedans = false
  for (const l of readFileSync(spec, 'utf8').split(/\r?\n/)) {
    if (/^##\s+/.test(l)) { dedans = /tests\s+modifi/i.test(l); continue }
    const x = dedans && /^\s*[-*]\s+(.+)$/.exec(l)
    if (x) {
      const v = x[1].trim().split(/\s+[:(—-]\s|\s+\(/)[0].trim().replace(/^`+|`+$/g, '').trim()
      if (v) items.push(v.replace(/\\/g, '/').toLowerCase())
    }
  }
  return items
}

// 0.25 (K32) : test absent de la branche cible (créé dans le lot, commité ou non). Casse ignorée (Windows). Reste protégé :
// flux NTFS (« : »), chemin détourné (jonction, lien, nom court 8.3), erreur de Git.
function absentDeLaCible(info, rel) {
  const reel = p => slash(realpathSync.native(p)).toLowerCase()
  if (rel.includes(':') || reel(`${info.top}/${rel}`) !== `${reel(info.top)}/${rel.toLowerCase()}`) return false
  for (const cible of ['main', 'master']) {
    const liste = git(info.top, 'ls-tree', '-r', '-z', '--name-only', `refs/heads/${cible}`)
    if (liste) return !liste.toLowerCase().split('\0').includes(rel.toLowerCase())
  }
  return false
}

function protege(p, ctx) {
  const n = String(p).replace(/\\/g, '/').replace(/^["']+|["']+$/g, '')
  if (!n) return false
  const abs = absolu(ctx.cwd, n)
  const info = depot(path.dirname(abs), ctx.projet, ctx.cache)
  if (!sous(abs, info.top)) return false
  const rel = abs.slice(info.top.length + 1)
  if (/(^|\/)\.scratch\/quarantine\//i.test(rel)) return false
  if (!info.motifs.some(m => regle(m).test(rel))) return false
  if (estTest(rel, info.cfg)) {
    if (!existsSync(abs) || absentDeLaCible(info, rel)) return false    // nouveau fichier de test : permis
    if (testsListes(info).includes(rel.toLowerCase())) return false      // listé sous « Tests modifiés »
  }
  return true
}

const FICHIER_PUSH = /jaraaf[\\/]+([^\\/]+[\\/]+)?(push[\\/]+pret\.|decisions\.jsonl)/i
// mêmes motifs que outils/pousser.ps1 (Test-PushReserve) : jugés sans guillemets ni accents graves
function pushReserve(commande) {
  const n = commande.replace(/["'`^]/g, '')
  if (/jaraaf(\.ps1)?(?![\w-])/i.test(n) && /(?<![\w.-])(pousser|pret-a-pousser)(?![\w-])/i.test(n)) return true
  if (/(jaraaf\.ps1|jaraaf[\\/]+jaraaf)\s+[-$@(]/i.test(n) || /(^|[\\/\s=:(+])go-[^\s\\/]*\.txt|JARAAF_COURTIER/i.test(n)) return true
  return /(^|[\\/\s=(:])(push[\\/]+pret\.|decisions\.jsonl)/i.test(n) &&
    /(>|\btee\b|sed\s+-i|perl\s+-pi|truncate|Set-Content|Add-Content|Clear-Content|Out-File|Set-Item|Copy-Item|Move-Item|Remove-Item|Rename-Item|New-Item|\b(cp|mv|rm|del|ri|sc|clc|ac|ren|rni|mi|ni)\b|::(Write|Append|Delete|Move|Copy|Replace|Create|Open))/i.test(n)
}

// ---------- noyau : jamais assoupli, même avec la dérogation
function noyau(outil, fichier, commande) {
  if (COMMANDE.includes(outil) && /(scratch|tabax)\.ps1["']?\s+accord\b/i.test(commande))
    refuser('Tabax : scratch.ps1 accord (ou tabax.ps1 accord) est réservé à Moussa. Demande-lui de le lancer dans son terminal ; ne reformule pas la commande.')
  const cat = /jaraaf[\\/]+(commandes|jaraaf\.config|noyau)\.json/i
  if ((ECRITURE.includes(outil) && cat.test(fichier)) ||
    (COMMANDE.includes(outil) && cat.test(commande) && /(>|\btee\b|sed\s+-i|perl\s+-pi|Set-Content|Add-Content|Out-File|Copy-Item|Move-Item|Remove-Item|New-Item|\bcp\b|\bmv\b|\brm\b|WriteAll)/i.test(commande)))
    refuser('scratch : jaraaf\\commandes.json (liste fermée des commandes, rescellée par jaraaf.ps1 sceller-commandes) et jaraaf.config.json (chemins C, réglages des projets) sont réservés à Moussa. Ne reformule pas la commande.')
  if (ECRITURE.includes(outil) && /(^|[\\/])\.git[\\/]+(config$|hooks([\\/]|$))|(^|[\\/])\.(gitconfig|git-credentials)$|[\\/]AppData[\\/]+Local[\\/]+scratch[\\/]|\.gatekey$/i.test(fichier))
    refuser(`scratch : écriture refusée (${fichier}) : fichiers internes de Git et clés de scratch réservés à Moussa. Ne reformule pas la commande.`)
  if (ECRITURE.includes(outil) && FICHIER_PUSH.test(fichier))
    refuser(`scratch : écriture refusée (${fichier}) : résumé avant push et decisions.jsonl écrits par jaraaf.ps1 seul.`)
  if (!COMMANDE.includes(outil) || !commande) return
  if (/jaraaf\.ps1[^\r\n|;&]*\bmission\b[^\r\n|;&]*\bsigner\b/i.test(commande) || /(scratch|tabax)\.ps1[^\r\n|;&]*\bexemples-valider\b/i.test(commande))
    refuser('Tabax : signer une mission (jaraaf.ps1 mission signer) et valider des exemples (scratch.ps1 exemples-valider) sont réservés à Moussa, dans un terminal. Ne reformule pas la commande.')
  if (/(LOCALAPPDATA|LocalApplicationData|\bAPPDATA\b|AppData[\\/])/i.test(commande) && /(?<![.\w-])scratch[\\/]/i.test(commande))
    refuser('Tabax : le dossier local de la trousse (clés, scellés, signatures de mission, jeux d\'exemples validés) est réservé à Moussa. Ne reformule pas la commande.')
  if (/jaraaf\.ps1["']?\s+autoriser\b/i.test(commande))
    refuser("scratch : jaraaf.ps1 autoriser se lance seulement dans la fenêtre Jaraaf, avec l'accord de Moussa. Ne reformule pas la commande.")
  if (pushReserve(commande))
    refuser('scratch : le push sur ordre, son résumé et decisions.jsonl appartiennent à la fenêtre Jaraaf. Une session de lot ne pousse jamais. Ne reformule pas la commande.')
  const f = path.join(ICI, 'noyau.json')
  if (!existsSync(f)) return
  for (const r of lireJson(f).commandes) {
    if (regle(r.re).test(commande))
      refuser(`scratch : commande refusée, elle touche le noyau inviolable (règle ${r.id}). Le push reste à Moussa (scratch.ps1 pousser). Ne reformule pas la commande.`)
  }
}

// ---------- équipe : périmètre d'écriture de l'agent, règles de base de données
function equipe(entree, outil, fichier, commande, ctx, env) {
  const agents = lireSi(path.join(ICI, 'agents.json'))?.agents || []
  const duProjet = depot(ctx.projet, ctx.projet, ctx.cache)
  const racine = duProjet.top
  const proprietes = lireSi(`${racine}/.claude/hooks/proprietes.json`)
  const perimetres = lireSi(path.join(ICI, 'perimetres.json'))
  // ancien nom (soma-base…) -> identifiant de métier
  const canon = n => agents.find(a => a.id === n || (a.vient_de || []).includes(n))?.id ?? n

  if ((proprietes || perimetres) && COMMANDE.includes(outil)) {
    // exception du propriétaire (20/11) : -Save permis sur la seule copie jetable soma_rh_pme25
    if (/verify-payroll/i.test(commande) && /(^|\s)-save\b/i.test(commande) && !/-Database\s+['"]?soma_rh_pme25['"]?(\s|$)/i.test(commande))
      refuser('verify-payroll -Save interdit sans accord écrit du propriétaire.')
    if (/(^|[\s;&|"'(])psql(\.exe)?(\s|$|["'])/i.test(commande) && !/ON_ERROR_STOP=(1|on|true)\b/i.test(commande))
      refuser('psql sans ON_ERROR_STOP=1 : ajouter « -v ON_ERROR_STOP=1 » (une erreur SQL ne doit pas passer inaperçue).')
  }
  if (!ECRITURE.includes(outil) || !fichier) return

  const abs = absolu(ctx.cwd, fichier)
  const info = depot(path.dirname(abs), ctx.projet, ctx.cache)
  // un autre dépôt que le projet (ses worktrees compris) est « hors du projet »
  const rel = sous(abs, info.top) && info.principal.toLowerCase() === duProjet.principal.toLowerCase() ? abs.slice(info.top.length + 1) : null

  if ((proprietes || perimetres) && rel && /^db\/migrations\/[^/]+\.sql$/i.test(rel)) {
    const liste = env.SOMA_MIGRATIONS_APPLIQUEES
    const appliquee = liste ? readFileSync(liste, 'utf8').split(/\r?\n/).map(s => s.trim()).includes(rel.split('/').pop())
      : git(info.top, 'ls-files', rel) !== ''
    if (appliquee) refuser(`${rel} est déjà appliquée : ne jamais la modifier, écrire une nouvelle migration horodatée.`)
  }

  const membre = n => agents.some(a => a.id === canon(n)) || (proprietes?.agents || []).includes(n)
  const type = String(entree.agent_type || '')
  const role = type && (membre(type) || (perimetres && type.startsWith('soma-'))) ? type : env.AGENT_ROLE
  if (!role) return
  const id = canon(role)
  if ((proprietes || perimetres) && !membre(role)) refuser(`Rôle inconnu « ${role} » : AGENT_ROLE doit être un agent de agents.json.`)
  const memoire = rel && new RegExp(`^\\.claude/agent-memory/(${id}|${role.replace(/[^\w-]/g, '')})/`, 'i').test(rel)

  const agent = agents.find(a => a.id === id)
  // 0.29 (K29h1) : ecriture_hors_depot = globs relatifs au dossier Jaraaf (<projet>/missions/** pour Soskat), jamais ailleurs
  const jd = slash(env.JARAAF_DIR || 'C:/IT-Mozaic/jaraaf')
  const reel = p => { let d = p; while (d && !existsSync(d)) { const h = path.dirname(d); if (h === d) return null; d = h } try { return slash(realpathSync(d)) + p.slice(d.length) } catch { return null } }
  const horsOk = sous(abs, jd) && (agent?.ecriture_hors_depot || []).some(g => glob(g).test(abs.slice(jd.length + 1))) &&
    (r => r && sous(r, reel(jd) || jd) && (agent.ecriture_hors_depot || []).some(g => glob(g).test(r.slice((reel(jd) || jd).length + 1))))(reel(abs))   // lien ou jonction : le chemin réel doit rester dans le dossier Jaraaf
  if (agent?.ecriture && !memoire && !horsOk && !(rel && agent.ecriture.some(g => glob(g).test(rel))))
    refuser(`${id} n'écrit que dans ${agent.ecriture.join(', ') || 'rien (lecture seule)'} : ${rel ?? abs} refusé (agents.json).`)

  if (perimetres && rel && !memoire) {
    const permis = Object.entries(perimetres).filter(([k]) => canon(k) === id).flatMap(([, v]) => v)
    if (!permis.some(r => new RegExp(r, 'i').test(rel)))
      refuser(`${role} n'écrit pas dans ${rel} (perimetres.json). Passer par une fiche de relais pour l'agent propriétaire.`)
  }
  if (proprietes && (proprietes.agents || []).some(a => canon(a) === id)) {
    const prop = rel && (proprietes.regles || []).find(([g]) => glob(g).test(rel))?.[1]
    const lecture = Object.entries(proprietes.lecture_seule || {}).filter(([a]) => canon(a) === id).flatMap(([, v]) => v)
    const raison = rel && lecture.some(g => glob(g).test(rel)) ? 'lecture seule pour cet agent'
      : prop && canon(prop) === id ? null
        : prop ? (prop === 'personne' ? 'réservé à Moussa ou à une demande de changement' : `propriétaire : ${prop}`)
          : 'aucun propriétaire (ou hors du projet)'
    if (raison) refuser(`Refusé : ${rel ?? abs} (${raison}). ${role} n'écrit que dans son périmètre ; pour le reste, passer par une demande de changement.`)
  }
}

function decider(entree, env) {
  const outil = String(entree.tool_name || '')
  if (!ECRITURE.includes(outil) && !COMMANDE.includes(outil)) return
  const ti = entree.tool_input || {}
  const fichier = String(ti.file_path ?? ti.notebook_path ?? ti.path ?? '')
  const commande = String(ti.command ?? '')
  noyau(outil, fichier, commande)

  const projet = env.CLAUDE_PROJECT_DIR || process.cwd()
  const ctx = { projet, cwd: String(entree.cwd || projet), cache: new Map() }
  equipe(entree, outil, fichier, commande, ctx, env)
  if (env.SCRATCH_ALLOW_PROTECTED === '1') return

  if (ECRITURE.includes(outil)) {
    if (fichier && protege(fichier, ctx))
      refuser(`scratch : écriture bloquée sur un chemin protégé (${fichier}). Un nouveau fichier de test est permis ; pour un test existant ou une vérification, proposer dans .scratch/quarantine/ ou demander à Moussa.`)
    return
  }
  if (!commande.trim()) return
  // cibles d'écriture probables : après une redirection, ou argument d'une commande d'écriture
  const cibles = [...commande.matchAll(/(?:>>?|\|\s*tee(?:\s+-a)?)\s*("[^"]+"|'[^']+'|\S+)/gi)].map(m => m[1])
  if (/\b(sed\s+-i|perl\s+-pi|rm|del|mv|cp|move|copy|Set-Content|Add-Content|Out-File|Remove-Item|Move-Item|Copy-Item|New-Item|git\s+(checkout|restore|rm|mv))\b/i.test(commande))
    cibles.push(...commande.split(/\s+/).filter(t => /[/\\.]/.test(t)))
  for (const c of cibles) {
    if (protege(c, ctx))
      refuser(`scratch : commande bloquée, elle semble modifier un chemin protégé (${c}). Proposer dans .scratch/quarantine/ ou demander à Moussa.`)
  }
}

// 0.28 (K29g) : battement de l'agent, écrit à chaque appel d'outil admis : <JARAAF_DIR>\<projet>\battements\<session>.json.
// Sans le dossier Jaraaf, ou en cas d'erreur, rien n'est écrit et la session n'est jamais gênée. Le nombre de tours est
// incrémenté par le crochet de fin de tour (stop-check.ps1). Écriture atomique ; aucun appel à git.
function battement(e, env) {
  try {
    const jdir = env.JARAAF_DIR || 'C:/IT-Mozaic/jaraaf'
    const cfgf = path.join(jdir, 'jaraaf.config.json')
    if (!e.session_id || !existsSync(cfgf)) return
    const cwd = e.cwd || env.CLAUDE_PROJECT_DIR || process.cwd()
    // dépôt principal et lot (nom du worktree) lus dans .git, sans lancer git
    let d = path.resolve(cwd), principal = '', lot = ''
    for (let i = 0; i < 12 && !principal; i++, d = path.dirname(d)) {
      const g = path.join(d, '.git')
      if (existsSync(g)) {
        if (statSync(g).isDirectory()) principal = slash(d)
        else { const m = /gitdir:\s*(.+)/.exec(readFileSync(g, 'utf8')); if (m) { const gd = slash(m[1].trim()); principal = gd.replace(/\/\.git\/worktrees\/.*$/, ''); lot = gd.split('/').pop() } }
      }
      if (path.dirname(d) === d) break
    }
    if (!principal) return
    const norm = p => slash(path.resolve(p)).toLowerCase()
    const depots = lireJson(cfgf).depots || {}
    const projet = Object.keys(depots).find(k => norm(depots[k]) === norm(principal))
    if (!projet) return
    const dossier = path.join(jdir, projet, 'battements')
    mkdirSync(dossier, { recursive: true })
    const f = path.join(dossier, `${e.session_id.replace(/[^\w.-]/g, '_')}.json`)
    let avant = {}
    try { avant = lireJson(f) } catch { }
    const now = new Date().toISOString().replace(/\.\d+Z$/, 'Z')
    const outil = String(e.tool_name || '')
    const b = {
      session: e.session_id, agent: String(env.JARAAF_AGENT || e.agent_type || ''), lot: String(env.JARAAF_LOT || lot || ''), etape: String(env.JARAAF_ETAPE || avant.etape || ''),
      dernier_outil: outil, tours: Number(avant.tours || 0), depuis: avant.depuis || now, ts: now,
      parent: String(env.JARAAF_PARENT || ''), sous_agent: ['Agent', 'Task'].includes(outil) ? String((e.tool_input && e.tool_input.subagent_type) || 'agent').replace(/[^\w.-]/g, '').slice(0, 40) : ''
    }
    const tmp = `${f}.${process.pid}.tmp`
    writeFileSync(tmp, JSON.stringify(b) + '\n')
    try { renameSync(tmp, f) } catch { try { unlinkSync(tmp) } catch { } }
  } catch { }
}

try {
  const entree = JSON.parse(readFileSync(0, 'utf8').replace(/^﻿/, ''))
  decider(entree, process.env)
  battement(entree, process.env)
} catch (e) {
  process.stderr.write(e instanceof Refus ? `${e.message}\n` : `scratch : crochet du noyau en erreur (${e.message}), action bloquée par prudence.\n`)
  process.exitCode = 2
}
