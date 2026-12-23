import { career, tools } from '../content'
import { stage } from '../lib/stage'
import Panel from './Panel'

export function Career() {
  const light = (flag: number) => stage.world?.career.light(flag)
  return (
    <Panel id="experience" title={career.title} side="left" wide>
      <ol className="jobs" onPointerLeave={() => light(-1)}>
        {[...career.jobs].reverse().map((job) => (
          <li key={job.when} data-flag={job.flag} onPointerEnter={() => light(job.flag)}>
            <h3>{job.role}</h3>
            <p className="when">{job.when}</p>
            <p className="where">{job.company}</p>
            <p className="what">{job.text}</p>
          </li>
        ))}
      </ol>
      <p className="note">{career.study}</p>
    </Panel>
  )
}

export function Tools() {
  const lift = (n: number) => stage.world?.lift(n)
  return (
    <Panel id="tools" title={tools.title} side="left">
      <dl className="tools" onPointerLeave={() => lift(-1)}>
        {tools.groups.map((group, n) => (
          <div key={group.name} data-colour={n} onPointerEnter={() => lift(n)}>
            <dt>{group.name}</dt>
            <dd>{group.items.join(', ')}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  )
}
