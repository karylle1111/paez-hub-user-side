const demoClasses = [
  ["IT","IT Core – Networking","Section A","NET-101",9],
  ["GP","General Physics 1","Section A","PHYS-101",0],
  ["GC","General Chemistry 1","Section B","CHEM-101",0],
  ["BM","Business Mathematics","Section C","BMATH-101",0],
].map((entry,index)=>[...entry,{grade:"Grade 11",strand:"Academic",
  faculty:index===0 ? "Prof. Jaime Santos" : undefined,description:index===0 ? "Learn the basics of IP addressing and routing." : undefined,
  createdAt:Date.now()}]);
const demoClassStudents = [
  ["MA","Alcantara, Mark","Submitted","Submitted · 10:42 AM"],
  ["RB","Bautista, Rina","In progress","Question 14 of 20"],
  ["JC","Cruz, Jevon","Submitted","Submitted · 10:51 AM"],
  ["AD","Dela Cruz, Anna","In progress","Question 9 of 20"],
  ["KM","Ramos, Karylle","Submitted","Submitted · 10:38 AM"],
  ["PR","Reyes, Paolo","Locked","Assessment tab hidden three times"],
  ["LS","Santiago, Lea","Not started","Not started"],
  ["JV","Villanueva, Joel","In progress","Question 17 of 20"],
].map(([initials,name,status,detail],index)=>({initials,name,status,detail,number:"DEMO-"+(110+index),email:"student-"+(index+1)+"@example.invalid"}));
const adminIcon = {
  Home:"nav-home",Classes:"nav-classes",Records:"records",Profile:"nav-profile",
  Notifications:"bell","Generate Access Code":"key","Upload Material":"plus","New Assessment":"assessment",
};
const adminClassTabs = ["Students","Modules","Assessments"];
function AdminIcon({name}) {
  return <img alt="" className="admin-icon" src={"/assets/paez-"+adminIcon[name]+".svg"}/>;
}
function AdminButton({children, onClick, tone="", type="button", ...props}) {
  return <button type={type} className={"admin-button "+tone} onClick={onClick} {...props}>{children}</button>;
}
function ProfileActionButtons({onReport,onSignOut}) {
  return <div className="portal-profile-actions">
    <AdminButton tone="profile-report-button" aria-haspopup="dialog" onClick={onReport}>Report an issue</AdminButton>
    <AdminButton aria-haspopup="dialog" onClick={onSignOut}>Sign out</AdminButton>
  </div>;
}
function AdminCard({children, className=""}) {
  return <section className={"admin-card "+className}>{children}</section>;
}
function AdminLabel({children}) { return <p className="admin-label">{children}</p>; }
function PortalPanelHeading({label,title}) {
  return <header className="portal-panel-heading">
    {label && <AdminLabel>{label}</AdminLabel>}
    <h2>{title}</h2>
  </header>;
}
const settingIcons={
  "Edit Account Information":"paez-nav-profile.svg",
  "Email Verification":"34d8a4f1-44fc-4143-a56c-6f236558d77d.svg",
  "Security Questions":"5720e9c1-68e2-4f88-b7e3-a144797f7fde.svg",
  "Change Password":"15abd8c5-c55d-4bd7-9894-b9f183971365.svg",
  "Admins & Permissions":"paez-nav-profile.svg",
  "Activity logs":"paez-records.svg",
  "Invite staff":"paez-nav-profile.svg",
  "Academic Details":"paez-nav-classes.svg",
  "Exemption requests":"paez-records.svg"
};
function PortalSetting({label,description,onClick,dialog=false,icon=settingIcons[label]}) {
  return <button className="portal-setting" type="button" onClick={onClick} aria-haspopup={dialog ? "dialog" : undefined}>
    <span className="portal-setting-icon"><img src={"/assets/"+icon} alt=""/></span>
    <span className="portal-setting-copy"><strong>{label}</strong><small>{description}</small></span>
    <span className="portal-chevron" aria-hidden="true"/>
  </button>;
}
function PortalDetails({rows,compact=false}) {
  return <dl className={"portal-details"+(compact ? " portal-details-compact" : "")}>{rows.map(([label,value])=><div key={label}>
    <dt>{label}</dt><dd>{value ?? "—"}</dd>
  </div>)}</dl>;
}
function ProfileInformation({profile,email,role,status,uuid,verified,onVerification}) {
  const rows=[
    ...(profile ? [["First name",profile.first],["Middle initial",profile.middle],["Last name",profile.last],
      ["Suffix",profile.suffix],["Gender",profile.sex],["Date of birth",profile.birthdate]] : []),
    ["Email address",email],["Account role",role],["Account status",status],["System UUID",uuid]
  ];
  return <AdminCard>
    <PortalPanelHeading label="Profile details" title="Account Information"/>
    <PortalDetails compact rows={rows.map(([label,value])=>[label,value || "—"])}/>
    <PortalSetting label="Email Verification" description={verified ? "Email address verified" : "Review your email verification status"} onClick={onVerification} dialog/>
  </AdminCard>;
}
function AdminField({label,children,editable=false,...props}) {
  const control=children || <input {...props}/>;
  return <label className="admin-field"><span>{label}</span>{editable ? <span className="account-editable-control">{control}
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <path d="m4 16-1 5 5-1L20 8l-4-4L4 16Zm10-10 4 4"/>
    </svg></span> : control}</label>;
}
function AdminStats({values,onSelect}) {
  return <div className="admin-stats">{values.map(([label,total,color])=>{
    const content = <><strong>{total}</strong><small>{label}</small></>;
    return onSelect
      ? <button key={label} type="button" className={color} aria-haspopup="dialog" onClick={()=>onSelect(label,total)}>{content}</button>
      : <div key={label} className={color}>{content}</div>;
  })}</div>;
}
function AdminStudent({student,detail,children}) {
  return <div className="admin-row admin-student">
    <span className="admin-avatar">{student.initials}</span><strong>{student.name}</strong><span className="admin-detail">{detail || student.number}</span>{children}
  </div>;
}

function MonitorStatus({status}) {
  const tone=status==="Locked" ? "absent" : ["Submitted","Unlocked","Active","Visible again","Reviewed"].includes(status) ? "present" : "";
  return <span className={"admin-pill "+tone}>{status}</span>;
}

function isClassFaculty(details,email,name,demo) {
  return Boolean(details && (details.facultyKey ? details.facultyKey===email : demo || (name && details.faculty===name)));
}

function updateTabIntervals(events,hidden,time,outcome,id) {
  const last=events.at(-1);
  const open=last && last.endedAt==null;
  if(hidden) return open ? events : [...events,{id,hiddenAt:time}];
  if(!open)return events;
  return [...events.slice(0,-1),{...last,endedAt:Math.max(last.hiddenAt,time),outcome}];
}

function demoTabActivity() {
  const time=Date.now();
  const student=demoClassStudents.find(person=>person.status==="Locked");
  return {[student.number]:{[demoExamId]:[
    {id:"demo-tab-1",hiddenAt:time-40000,endedAt:time-32000,outcome:"Visible again"},
    {id:"demo-tab-2",hiddenAt:time-27000,endedAt:time-15000,outcome:"Visible again"},
    {id:"demo-tab-3",hiddenAt:time-8000,endedAt:time-8000,outcome:"Attempt locked"}
  ]}};
}

const tabEventTime = new Intl.DateTimeFormat("en-PH",{dateStyle:"medium",timeStyle:"medium",timeZone:"Asia/Manila"});
function timeAway(milliseconds) {
  const seconds=Math.max(0,Math.floor(milliseconds/1000));
  const parts=[[Math.floor(seconds/3600),"h"],[Math.floor(seconds%3600/60),"m"],[seconds%60,"s"]];
  return parts.filter(([value])=>value>0).map(([value,unit])=>value+unit).join(" ") || (milliseconds>0 ? "<1s" : "0s");
}

function TabSwitchingPage({assessment,assessments,catalog,students,activity,clock,onAssessment,onReview}) {
  const [filter,setFilter]=React.useState("All students");
  const [selectedId,setSelectedId]=React.useState(null);
  const timelineHeading=React.useRef(null);
  React.useEffect(()=>{if(selectedId)timelineHeading.current?.focus();},[selectedId]);
  if(!assessment)return <AdminCard><PortalPanelHeading title="Tab switching"/><EmptyState kind="monitor"/></AdminCard>;

  const roster=students.map(student=>{
    const events=activity[student.number]?.[assessment.id] || [];
    const last=events.at(-1);
    return {...student,events,last,away:last && last.endedAt==null,
      total:events.reduce((sum,event)=>sum+Math.max(0,(event.endedAt ?? clock)-event.hiddenAt),0)};
  });
  const withEvents=roster.filter(student=>student.events.length>0);
  const awayNow=roster.filter(student=>student.away).length;
  const visible=filter==="With events" ? withEvents : roster;
  const selected=roster.find(student=>student.number===selectedId);
  return <div className="admin-grid admin-monitor">
    <AdminCard className="admin-live exam-monitor-summary">
      <PortalPanelHeading label="Assessment" title={assessment.title}/>
      <p className="exam-monitor-context">{classTitle(catalog[assessment.subject])}</p>
      {assessments.length>1 && <AdminField label="Switch assessment">
        <select value={assessment.id} onChange={event=>onAssessment(event.target.value)}>
          {assessments.map(item=><option key={item.id} value={item.id}>{item.title} · {classTitle(catalog[item.subject])}</option>)}
        </select>
      </AdminField>}
      <AdminStats values={[["Students with events",withEvents.length],["Away now",awayNow]]}/>
      <p className="exam-monitor-note">Events show when the assessment tab became hidden or visible. The cause is unavailable.</p>
    </AdminCard>
    <div className="admin-stack">
      <AdminCard className="admin-monitor-list">
        <PortalPanelHeading label={visible.length+" of "+roster.length+" students"} title="Tab activity"/>
        <SpecTabs tabs={["All students","With events"]} active={filter} onChange={setFilter}/>
        {filter==="All students" && roster.length>0 && !withEvents.length && <p>No tab-hidden events recorded for this assessment.</p>}
        {!visible.length ? filter==="With events" ? <p>No tab-hidden events recorded for this assessment.</p> : <EmptyState kind="roster"/> :
          <ul className="admin-rows">
            {visible.map(student=><li className="admin-row exam-activity-row" key={student.number}>
              <div className="exam-activity-student">
                <span className="admin-avatar" aria-hidden="true">{student.initials}</span><strong>{student.name}</strong>
              </div>
              <div className="exam-activity-actions">
                <MonitorStatus status={student.status}/>
                {student.away && <MonitorStatus status="Away now"/>}
              </div>
              {student.last && <dl className="exam-activity-metrics">
                <div><dt>Events</dt><dd>{student.events.length}</dd></div>
                <div><dt>Time away</dt><dd>{timeAway(student.total)}</dd></div>
                <div><dt>Last hidden</dt><dd>{tabEventTime.format(student.last.hiddenAt)} PHT</dd></div>
              </dl>}
              {student.last && <AdminButton tone="plain" aria-label={"View timeline for "+student.name}
              onClick={()=>{
                if(selectedId===student.number)timelineHeading.current?.focus();
                else setSelectedId(student.number);
                }}>View timeline ›</AdminButton>}
            </li>)}
          </ul>}
      </AdminCard>
      {selected && <AdminCard className="admin-monitor-list">
        <header className="portal-panel-heading exam-timeline-heading">
          <div><AdminLabel>Activity timeline</AdminLabel><h2 ref={timelineHeading} tabIndex={-1}>{selected.name}</h2></div>
          <AdminButton tone="plain" onClick={()=>setSelectedId(null)}>Close timeline</AdminButton>
        </header>
        <ol className="admin-rows">
          {[...selected.events].reverse().map(event=><li className="admin-row exam-timeline-row" key={event.id}>
            <div className="exam-timeline-event">
              <strong>Exam tab hidden</strong>
              <time dateTime={new Date(event.hiddenAt).toISOString()}>{tabEventTime.format(event.hiddenAt)} PHT</time>
            </div>
            <div className="exam-activity-actions">
              <MonitorStatus status={event.endedAt==null ? "Away now" : event.outcome}/>
              {event.reviewedAt!=null ? <MonitorStatus status="Reviewed"/> :
                <AdminButton tone="plain" onClick={()=>onReview(assessment,selected.number,event.id)}>Mark reviewed</AdminButton>}
            </div>
            <div className="exam-timeline-duration">
              <strong>{timeAway((event.endedAt ?? clock)-event.hiddenAt)} away</strong>
              {event.endedAt!=null && <time dateTime={new Date(event.endedAt).toISOString()}>{tabEventTime.format(event.endedAt)} PHT</time>}
            </div>
          </li>)}
        </ol>
      </AdminCard>}
    </div>
  </div>;
}

function NotificationBell({unread,current,onOpen}) {
  return <button type="button" className="admin-notifications-button" aria-label={unread ? "Notifications, "+unread+" unread" : "Notifications"} aria-current={current ? "page" : undefined} onClick={onOpen}>
    <AdminIcon name="Notifications"/>{unread>0 && <span className="notification-unread-dot" aria-hidden="true"/>}
  </button>;
}
function WorkspaceHeader({portal,title,unread,current,onOpen,onHome,nodeProps}) {
  const mark=<img src="/assets/paez-school-seal.jpg" alt="Timoteo Paez Integrated School"/>;
  return React.createElement("header", {
    ...nodeProps,
    className:["admin-header","portal-header",nodeProps?.className].filter(Boolean).join(" ")
  },
  onHome ? <button type="button" className="portal-header-seal" aria-label="Portal home" onClick={onHome}>{mark}</button> :
    <span className="portal-header-seal">{mark}</span>,
  <div className="portal-header-identity"><p>{portal}</p><h1>{title}</h1></div>,
  <div className="admin-header-actions"><NotificationBell unread={unread} current={current} onOpen={onOpen}/></div>);
}
function useNotificationFeed(entries,scope,sharedHistory) {
  const localHistory=React.useState({});
  const [history,setHistory]=sharedHistory || localHistory;
  const {read=[],dismissed=[]}=history[scope] || {};
  const items=entries.filter(entry=>!dismissed.includes(entry.id)).map(entry=>({...entry,unread:!read.includes(entry.id)}));
  const update=(field,ids)=>setHistory(previous=>({...previous,[scope]:{
    ...previous[scope],[field]:[...new Set([...(previous[scope]?.[field] || []),...ids])]
  }}));
  return {items,unread:items.filter(item=>item.unread).length,
    markRead:id=>update("read",[id]),markAllRead:()=>update("read",items.map(item=>item.id)),
    clear:()=>update("dismissed",items.map(item=>item.id))};
}
function NotificationFeed({items,filter,onFilter,onReadAll,onClear,onOpen,topic}) {
  const unread=items.filter(item=>item.unread).length;
  const visible=items.filter(item=>filter==="All" || item.unread);
  return <section className="portal-notification-feed">
    <AdminCard className="admin-hero admin-updates"><div><h2>{unread} unread {unread===1 ? "notification" : "notifications"}</h2><p>{topic}</p></div></AdminCard>
    <div className="admin-toolbar"><div className="admin-tabs">{["All","Unread"].map(label=><AdminButton key={label} aria-pressed={filter===label} tone={filter===label ? "primary" : ""} onClick={()=>onFilter(label)}>{label}</AdminButton>)}</div>
      <div className="admin-buttons"><AdminButton tone="plain" disabled={!unread} onClick={onReadAll}>Mark all as read</AdminButton><AdminButton tone="plain" disabled={!items.length} onClick={onClear}>Clear all</AdminButton></div>
    </div>
    {visible.length ? <div className="admin-grid">{[...new Set(visible.map(item=>item.group))].map(group=>{
      const rows=visible.filter(item=>item.group===group);
      const count=rows.filter(item=>item.unread).length;
      return <AdminCard className="admin-notifications" key={group}><div><h2>{group}</h2><small>{count ? count+" unread" : "Already read"}</small></div>
        {rows.map(item=><article key={item.id} className={item.unread ? "unread" : ""}><small>{item.category}</small>{item.time && <time dateTime={new Date(item.when).toISOString()}>{item.time}</time>}<strong>{item.title}</strong><p>{item.detail}</p>
          {(item.label || item.unread) && <AdminButton tone="plain" onClick={()=>onOpen(item)}>{item.label ? item.label+" ›" : "Mark as read"}</AdminButton>}</article>)}
      </AdminCard>;
    })}</div> : <AdminCard>No {filter==="Unread" ? "unread " : ""}notifications.</AdminCard>}
  </section>;
}
const recordFields=["grade","strand","section","subject","assessment"];
const emptyRecordFilters={grade:"",strand:"",section:"",subject:"",assessment:""};

function AdminPortal({demo,hub,sync,onSyncPending,onRequestLogout,catalog,setCatalog,assessments,setAssessments,materials,setMaterials,results,accounts,memberships,accessCodes,clock,inProgress,issue,log,issueCode,account,email,verifyActor,updateAccount,
  sendExemptionToken,exemptionRequests,reports,attemptLocks,unlockAssessment,notificationHistory,tabActivity,reviewTabEvent}) {
  const [page,setPage] = React.useState("Home");
  const [subject,setSubject] = React.useState(0);
  const [query,setQuery] = React.useState("");
  const [selected,setSelected] = React.useState(null);
  const [dialog,setDialog] = React.useState(null);
  const [status,setStatus] = React.useState("");
  const [unlocked,setUnlocked] = React.useState([]);
  const [examFilter,setExamFilter] = React.useState("All");
  const [notificationFilter,setNotificationFilter] = React.useState("All");
  const [recordFilters,setRecordFilters]=React.useState(emptyRecordFilters);
  const [files,setFiles] = React.useState([]);
  const [materialTargets,setMaterialTargets] = React.useState([null]);
  const [materialTitle,setMaterialTitle] = React.useState("");
  const [preview,setPreview] = React.useState(null);
  const [editingAssessment,setEditingAssessment] = React.useState(null);
  const [monitorId,setMonitorId] = React.useState(null);
  const dialogRef = React.useRef(null);
  const title = page==="Students" && selected ? "Student actions" : page;
  const facultyName=account?.name || (demo ? "Demo faculty" : "");
  const selectedClass=catalog[subject];
  const classLabel = classTitle(selectedClass);
  const activeClasses=catalog.map((entry,index)=>({entry,index})).filter(({entry})=>classLifecycle(entry,clock)==="Active");
  const classWorkspace = adminClassTabs.includes(page);
  const activeNav = classWorkspace || ["Upload material","New assessment","Material preview"].includes(page) ? "Classes" :
    ["Exam Monitor","Tab Switching"].includes(page) ? "Home" : page;
  const recordClasses=catalog.flatMap((entry,index)=>["Active","Archived"].includes(classLifecycle(entry,clock)) ?
    [{grade:entry[5].grade,strand:normalizeStrand(entry[5].strand),section:entry[2],subject:String(index),entry}] : []);
  const recordOptions=index=>recordClasses.filter(row=>recordFields.slice(0,index).every(name=>!recordFilters[name] || row[name]===recordFilters[name]));
  const recordSubjects=new Set(recordOptions(4).map(row=>Number(row.subject)));
  const recordAssessments=assessments.filter(item=>item.state==="Published" && item.id && recordSubjects.has(item.subject));
  const recordedAssessment=recordAssessments.find(item=>item.id===recordFilters.assessment);
  const assessmentName=recordedAssessment?.title || "All assessments";
  const records=recordAssessments.filter(item=>!recordFilters.assessment || recordedAssessment===item).flatMap(item=>
    Object.entries(results).flatMap(([student,items])=>{
      const result=items[item.id];
      if(!result)return [];
      const entry=catalog[item.subject];
      const sampleName=demo ? demoClassStudents.find(person=>person.number===student)?.name : undefined;
      return [{id:item.id+"-"+student,name:accounts[student]?.name || sampleName || (demo && student==="demo" ? demoStudent.name : student),
        entry,title:item.title,score:result.score+"/"+result.total,state:result.expired ? "Timed out" : "Submitted"}];
    }));
  const ownsClass=index=>isClassFaculty(catalog[index]?.[5],email,facultyName,demo);
  const tabAssessments=assessments.filter(item=>item.state==="Published" && ownsClass(item.subject) &&
    ["Active","Archived"].includes(classLifecycle(catalog[item.subject],clock)));
  const liveAssessments=assessments.filter(item=>item.state==="Published" && classLifecycle(catalog[item.subject],clock)==="Active" &&
    clock>=scheduleTime(item.start) && clock<assessmentClosing(item));
  const monitorAssessment=page==="Tab Switching" ? tabAssessments.find(item=>item.id===monitorId) || tabAssessments[0] :
    (page==="Home" ? null : assessments.find(item=>item.id===monitorId)) || liveAssessments[0];
  const activeCode=Object.values(accessCodes).find(code=>code.kind==="pin" && clock>=code.start && clock<code.end && classLifecycle(catalog[code.subject],clock)==="Active");
  const sessionClass=catalog[liveAssessments[0]?.subject ?? activeCode?.subject];
  const monitorStatus=monitorAssessment && (liveAssessments.includes(monitorAssessment) ? "Active" :
    clock>=assessmentClosing(monitorAssessment) ? "Closed" : "Scheduled");
  const examTitle=monitorAssessment ? monitorAssessment.title+" · "+monitorStatus : "Assessment monitor";
  const trimmedTitle = materialTitle.trim();
  const currentMaterial = materials.find(item=>item.title===preview?.title && item.subject===preview?.subject);
  function rosterFor(index) {
    return Object.entries(memberships).flatMap(([key,classes])=>{
      const student=accounts[key];
      if(!student || !classes.includes(index) || student.role!=="Student" || student.deletedAt || student.purged)return [];
      return [{name:student.name,initials:student.name.split(/\s+/).slice(0,2).map(part=>part[0]).join("").toUpperCase(),number:key,email:key}];
    });
  }
  function classRosterFor(index) {
    const sample=demo && index===0 ? [...demoClassStudents,
      {...demoStudent,number:"demo",status:"Not started",detail:"Not started"}] : [];
    return [...sample,...rosterFor(index)];
  }
  const classRoster=classRosterFor(subject);
  const visibleRoster=classRoster.filter(student=>student.name.toLowerCase().includes(query.trim().toLowerCase()));
  const monitorStudents=monitorAssessment ? classRosterFor(monitorAssessment.subject).map(student=>{
    const result=results[student.number]?.[monitorAssessment.id];
    const lock=attemptLocks[student.number]?.[monitorAssessment.id];
    const locked=(lock && !lock.unlockedAt) || (demo && monitorAssessment.id===demoExamId && student.status==="Locked" && !unlocked.includes(student.number));
    const inSession=inProgress[monitorAssessment.id]?.includes(student.number) ||
      (demo && monitorAssessment.id===demoExamId && unlocked.includes(student.number));
    const state=result ? "Submitted" : locked ? "Locked" : inSession ? "In progress" : lock?.unlockedAt ? "Unlocked" : "Not started";
    return {...student,status:state,detail:result ? result.score+"/"+result.total : locked ? lock?.reason || student.detail : state};
  }) : [];
  const teacherRequests=exemptionRequests.filter(item=>ownsClass(item.subject));
  const adminUpdates=notificationDetails([
    ...assessments.filter(item=>item.state==="Published" && ownsClass(item.subject)).flatMap(item=>{
      const roster=classRosterFor(item.subject);
      const submissions=roster.flatMap(student=>results[student.number]?.[item.id] ? [results[student.number][item.id]] : []);
      const end=scheduleTime(item.end);
      const subject=classTitle(catalog[item.subject]);
      const allSubmitted=roster.length>0 && submissions.length===roster.length;
      const submittedByClose=submissions.filter(result=>result.submittedAt<=end).length;
      return [
        ...roster.flatMap(student=>{
          const lock=attemptLocks[student.number]?.[item.id];
          if(!lock)return [];
          return [...lock.history,lock].map(event=>({id:"locked-"+item.id+"-"+student.number+"-"+event.time,category:"Urgent assessment alert",title:"Student locked out: "+student.name,
            detail:subject+" · "+item.title+" · "+event.reason,label:"Monitor students",when:event.time,
            assessmentId:item.id,monitorFilter:lock.draft && !lock.unlockedAt ? "Locked" : "All"}));
        }),
        ...(allSubmitted ? [{id:"all-submitted-"+item.id,category:"Assessment submissions",title:"All students submitted: "+item.title,
          detail:subject+" · "+submissions.length+"/"+roster.length+" submitted",label:"Open records",when:Math.max(...submissions.map(result=>result.submittedAt)),recordsId:item.id}] : []),
        ...(!item.closedAt && clock>=end ? [{id:"auto-closed-"+item.id,category:"Assessments",title:"Assessment auto-closed: "+item.title,
          detail:subject+" · "+submittedByClose+" submitted, "+(roster.length-submittedByClose)+" missing",
          label:"Open records",when:end,recordsId:item.id}] : [])
      ];
    }),
    ...teacherRequests.map(item=>({id:"exemption-"+item.id,category:"Exemption requests",title:"Exemption request: "+item.studentName,
      detail:classTitle(catalog[item.subject])+" · "+(assessments.find(assessment=>assessment.id===item.assessmentId)?.title || "Assessment"),
      label:"Review request",when:item.time,requestId:item.id})),
    ...reports.filter(item=>item.reporterKey===email && item.role==="Admin").flatMap(item=>
      (item.statusUpdates || []).filter(change=>change.status!=="Open").map(change=>({
        id:"report-"+item.id+"-"+change.time,category:"Support",title:"Bug report "+change.status.toLowerCase()+": "+item.summary,
        detail:"BUG-"+String(item.number).padStart(3,"0")+" · Updated by "+change.by,when:change.time
      }))),
    ...(sync.pending ? [{id:"pending-sync-"+sync.pending+"-"+(sync.lastSyncedAt || ""),category:"Synchronization",title:"Records waiting to sync",
      detail:sync.pending+" local records waiting to sync to the Cloud Vault · "+(sync.lastSyncedAt ? "Last synced "+timestamp(sync.lastSyncedAt)+" PHT" : "No previous sync"),
      label:"Open Profile → Sync All"}] : []),
    ...(sync.failed ? [{id:"failed-sync-"+sync.failed,category:"Synchronization",title:"Sync needs review",
      detail:sync.failed+" failed to sync.",label:"View sync status"}] : [])
  ]);
  const notifications=useNotificationFeed(adminUpdates,"Admin:"+email,notificationHistory);

  React.useEffect(()=>{
    if(dialog && !dialogRef.current.open) dialogRef.current.showModal();
    if(!dialog && dialogRef.current.open) dialogRef.current.close();
  },[dialog]);
  React.useEffect(()=>{
    if(!status) return;
    const timer=setTimeout(()=>setStatus(""),3800);
    return ()=>clearTimeout(timer);
  },[status]);

  function go(next) {
    if(next==="Upload material") {
      setFiles([]);
      setMaterialTargets([activeClasses.some(item=>item.index===subject) ? subject : null]);
      setMaterialTitle("");
    }
    if(adminClassTabs.includes(next) && !selectedClass && !activeClasses.length)next="Classes";
    setPage(next);
    setSelected(null);
    setQuery("");
    setDialog(null);
    window.scrollTo(0,0);
  }
  function open(name,student=null) { setDialog({name,student}); }
  function complete(name,value) { setDialog({name,value}); }
  function filterRecords(field,value) {
    const index=recordFields.indexOf(field);
    setRecordFilters(previous=>Object.fromEntries(recordFields.map((key,i)=>[key,i<index ? previous[key] : i===index ? value : ""])));
  }
  function exportRecords(fields) {
    if(!records.length)return;
    const format=fields.get("format");
    const csv = ["Grade,Section,Subject,Assessment,Student,Score,Status",...records.map(({entry,title,name,score,state})=>
      [entry[5].grade,entry[2],entry[1],title,name,score,state].map(csvCell).join(","))].join("\r\n");
    const url = URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
    const link = document.createElement("a");
    link.href=url;
    link.download=(recordFilters.subject ? catalog[Number(recordFilters.subject)][3] : "assessment-records")+"-"+format+".csv";
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    setDialog(null);
  }
  function chooseMaterialFiles(event,append) {
    const chosen=Array.from(event.currentTarget.files);
    event.currentTarget.value="";
    if(!chosen.length)return;
    const next=append ? [...files,...chosen] : chosen;
    if(next.length>3 || next.some(item=>!/\.pdf$/i.test(item.name) || (item.type && item.type!=="application/pdf") || item.size>20971520 || !item.size)){
      setStatus("Choose up to 3 PDF files, each at most 20 MB.");
      return;
    }
    setFiles(next);
  }
  async function publishMaterial(event) {
    event.preventDefault();
    if(!files.length) {setStatus("Choose at least one PDF file.");return;}
    const fields = new FormData(event.currentTarget);
    if(!trimmedTitle || materialTargets.some(index=>classLifecycle(catalog[index])!=="Active")) {setStatus("Enter a material title and select active classes.");return;}
    try {
      const headers=await Promise.all(files.map(file=>file.slice(0,5).text()));
      if(headers.some(header=>header!=="%PDF-")) {setStatus("Each attachment must be a valid PDF file.");return;}
    } catch {setStatus("Could not read the selected files.");return;}
    const published=materialTargets.map(subject=>({title:trimmedTitle,description:fields.get("description").trim(),files,file:files[0],visible:true,subject,postedAt:Date.now()}));
    const [material]=published;
    setMaterials(items=>[...published,...items.filter(item=>item.title!==material.title || !materialTargets.includes(item.subject))]);
    setPreview(material);
    setSubject(material.subject);
    log("Uploaded material",material.title+" · "+materialTargets.map(index=>classTitle(catalog[index])).join(", "));
    complete("Material published",material.title);
  }
  function startAssessment(item) {
    if(!activeClasses.length){setStatus("Create a class before creating an assessment.");go("Classes");return;}
    setEditingAssessment(item || null);
    go("New assessment");
  }
  function canEditAssessment(item) {
    return item.state==="Draft" || (ownsClass(item.subject) && clock<scheduleTime(item.start) && !inProgress[item.id]?.length &&
      !Object.values(results).some(entries=>entries[item.id]) && !Object.values(attemptLocks).some(entries=>entries[item.id]?.draft));
  }
  function storeAssessment(draft,publish) {
    const {targets,...fields}=draft;
    if(editingAssessment?.state==="Published" && !canEditAssessment(editingAssessment)){
      go("Assessments");
      setStatus("This assessment has started. Its settings can no longer be changed.");
      return;
    }
    if(publish && targets.some(index=>classLifecycle(catalog[index])!=="Active"))return;
    const assessment = {
      ...fields,
      ...(publish ? {} : {targets}),
      title:draft.title.trim(),
      state:publish ? "Published" : "Draft",
      ...(publish ? {publishedAt:editingAssessment?.publishedAt || Date.now()} : {})
    };
    const saved=publish ? targets.map((subject,index)=>({...assessment,subject,id:index===0 ? assessment.id : crypto.randomUUID()})) : [assessment];
    setAssessments(items=>{
      const remaining=items.filter(item=>item.id!==assessment.id && item!==editingAssessment);
      return [...remaining,...saved];
    });
    setEditingAssessment(assessment);
    if(assessment.subject!=null)setSubject(assessment.subject);
    if(publish) {
      log("Published assessment",assessment.title+" · "+targets.map(index=>classTitle(catalog[index])).join(", "));
      go("Assessments");
      complete("Assessment published",assessment.title);
    } else {
      go("Assessments");
      setStatus("Assessment draft saved.");
    }
  }
  function openRecords(id) {
    setRecordFilters({...emptyRecordFilters,assessment:id});
    go("Records");
  }
  function canRelease(item) {
    return item?.scoreRelease==="manual" && ownsClass(item.subject) && !item.releasedAt && Object.values(results).some(entries=>entries[item.id]);
  }
  function releaseScores(item) {
    if(!canRelease(item))return;
    const releasedAt=Date.now();
    setAssessments(items=>items.map(current=>current.id===item.id ? {...current,releasedAt} : current));
    log("Released assessment scores",item.title);
    setDialog(null);
    setStatus("Assessment scores released.");
  }
  function openStudentAction(name,student) {
    if(name==="Unlock Student"){
      const choices=assessments.filter(item=>item.subject===subject && attemptLocks[student.number]?.[item.id]?.draft && !attemptLocks[student.number][item.id].unlockedAt);
      setDialog({name,student,assessment:choices.length===1 ? choices[0] : null,choices});
    } else open(name,student);
  }
  const tabs = (items,active,choose) => <div className="admin-tabs">{items.map(item=>
    <AdminButton key={item} tone={item===active?"primary":""} aria-pressed={item===active} onClick={()=>choose(item)}>{item}</AdminButton>)}</div>;
  const back = (label,destination) => <AdminButton tone="admin-back" onClick={()=>go(destination)}>‹ {label}</AdminButton>;
  const monitorStats=[["Submitted","present"],["In progress"],["Not started"],["Locked","absent"]]
    .map(([state,tone])=>[state,monitorStudents.filter(student=>student.status===state).length,tone]);
  const submittedCount=monitorStats[0][1];
  const enrollment=monitorStudents.length;
  const progress=<progress value={submittedCount} max={enrollment || 1} aria-label="Students who submitted"/>;
  const showExamPreview=(filter,total)=>setDialog({name:"Exam Monitor",filter,total});
  const closeExam=<AdminButton tone="danger" disabled={!liveAssessments.includes(monitorAssessment)} onClick={()=>open("Close examination")}>Force Close Exam</AdminButton>;
  const canViewTabActivity=tabAssessments.includes(monitorAssessment);
  const studentsWithTabActivity=canViewTabActivity ? monitorStudents.filter(student=>tabActivity[student.number]?.[monitorAssessment.id]?.length).length : 0;
  const openTabActivity=()=>{setMonitorId(monitorAssessment.id);go("Tab Switching");};
  const visibleMonitorStudents=monitorStudents.filter(student=>examFilter==="All" || student.status===examFilter);
  const monitorNavigation=<div className="exam-monitor-navigation">
    {back("Home","Home")}
    {canViewTabActivity && <nav className="admin-tabs" aria-label="Exam monitor views">
      <AdminButton tone={page==="Exam Monitor" ? "primary" : "plain"} aria-current={page==="Exam Monitor" ? "page" : undefined}
        onClick={()=>{if(page!=="Exam Monitor"){setMonitorId(monitorAssessment.id);go("Exam Monitor");}}}>Student progress</AdminButton>
      <AdminButton tone={page==="Tab Switching" ? "primary" : "plain"} aria-current={page==="Tab Switching" ? "page" : undefined}
        onClick={()=>{if(page!=="Tab Switching")openTabActivity();}}>Tab switching</AdminButton>
    </nav>}
  </div>;
  const quickActions = [["Generate Access Code",()=>open("Generate access code")],["Upload Material",()=>go("Upload material")],["New Assessment",()=>startAssessment()]];
  const nav = name => <button key={name} type="button" onClick={()=>go(name)} aria-current={activeNav===name?"page":undefined}>
    <span><AdminIcon name={name}/></span>{name}</button>;
  const studentActions = student => <div className="admin-student-actions">
    {["Issue Exemption Token","Unlock Student","Contact"].map(name=><AdminButton key={name} onClick={()=>openStudentAction(name,student)}>{name}</AdminButton>)}
  </div>;
  const intro = (heading,description) => <AdminCard className="admin-intro"><h2>{heading}</h2><p>{description}</p></AdminCard>;
  let content;
  switch(page) {
    case "Home":
      content=<>
        <AdminCard className="admin-hero"><div><AdminLabel>Active Session</AdminLabel>{sessionClass ? <>
          <h2>{classTitle(sessionClass)}</h2>{activeCode && activeCode.subject===catalog.indexOf(sessionClass) && <p>Session PIN expires {timestamp(activeCode.end)} PHT</p>}
        </> : <EmptyState kind="active"/>}</div></AdminCard>
        <div className="admin-stack">
          <AdminCard className="admin-quick"><AdminLabel>Quick actions</AdminLabel><div>
            {quickActions.map(([name,action])=><AdminButton key={name} onClick={action}><span><AdminIcon name={name}/></span>{name}</AdminButton>)}
          </div></AdminCard>
          <AdminCard className="admin-live"><AdminLabel>Live assessment status</AdminLabel>{monitorAssessment ? <><h2>{examTitle}</h2>{progress}<p className="admin-mobile-only">{submittedCount} / {enrollment} Students Submitted</p>
            <div className="admin-desktop-only"><AdminStats values={monitorStats} onSelect={showExamPreview}/></div>
            <div className="admin-buttons">
            <AdminButton tone="plain" onClick={()=>{setMonitorId(monitorAssessment.id);go("Exam Monitor");}}>Monitor students</AdminButton>
            {canViewTabActivity && <AdminButton tone="plain" onClick={openTabActivity}>Tab switching</AdminButton>}{closeExam}
          </div></> : <EmptyState kind="monitor"/>}</AdminCard>
        </div>
      </>;
      break;
    case "Classes":
      content=<><div><AdminButton tone="primary" onClick={()=>open("Create class")}>Create class</AdminButton></div><div className="admin-grid admin-classes">{catalog.map((entry,index)=>classLifecycle(entry)==="Active" && <button key={entry[3]} className="admin-class" onClick={()=>{setSubject(index);go("Students");}}>
        <span className="admin-avatar">{entry[0]}</span><div><small>{entry[5].grade} · {normalizeStrand(entry[5].strand)} · {entry[2]}</small><h2>{entry[1]}</h2>{entry[5].description && <p>{entry[5].description}</p>}
          {classSchedule(entry[5]).map(({day,start,end})=><p key={day+start}>{day} · {start}–{end} PHT</p>)}
          <p>{entry[4]} enrolled students</p><p>Class code {entry[3]}</p></div><span className="admin-mobile-only">›</span>
      </button>)}</div>{!activeClasses.length && <AdminCard><EmptyState kind="classes"/></AdminCard>}</>;
      break;
    case "Students":
      content=<AdminCard className="admin-list admin-students">
        <input className="admin-search" aria-label="Search student name" placeholder="Search student name..." value={query} onChange={event=>{setQuery(event.target.value);setSelected(null);}}/>
        <div className="admin-rows">{visibleRoster.map(student=>
          <div className="admin-student-entry" key={student.number}>
            <AdminStudent student={student}><button type="button" className="admin-more" aria-label={"Actions for "+student.name} aria-expanded={selected===student.number}
              onClick={()=>setSelected(selected===student.number ? null : student.number)}>···</button></AdminStudent>
            {selected===student.number && studentActions(student)}
          </div>)}
        {!classRoster.length ? <EmptyState kind="roster"/> : !visibleRoster.length && <p>No students match this search.</p>}</div>
      </AdminCard>;
      break;
    case "Modules":
      content=<AdminCard className="admin-list admin-resource-list"><AdminButton tone="outline" onClick={()=>go("Upload material")}>+ Upload PDF Material</AdminButton>
        <div className="admin-rows">{materials.filter(item=>item.subject===subject).map(item=><button key={item.title} className="admin-row admin-resource" onClick={()=>{setPreview(item);go("Material preview");}}>
          <strong>{item.title}</strong><span className="admin-pill">{item.visible?"Visible to students":"Hidden from students"}</span></button>)}
          {!materials.some(item=>item.subject===subject) && <EmptyState kind="modules"/>}</div>
      </AdminCard>;
      break;
    case "Assessments":
      content=<AdminCard className="admin-list admin-resource-list"><AdminButton tone="outline" onClick={()=>startAssessment()}>+ New assessment</AdminButton>
        <div className="admin-rows">{assessments.filter(item=>item.subject===subject).map((item,index)=>{
          const state=item.state==="Published" ? clock<scheduleTime(item.start) ? "Scheduled" : clock<assessmentClosing(item) ? "Active" : "Closed" : item.state;
          const monitor=()=>{setMonitorId(item.id);go("Exam Monitor");};
          return <div key={item.id ?? index} className="admin-row admin-resource admin-assessment-row">
            <strong><button type="button" onClick={item.state==="Draft" ? ()=>startAssessment(item) : monitor}>{item.title || "Untitled assessment"}</button></strong>
            <span className="admin-detail">{item.state==="Draft" ? "Continue editing" : item.type}</span>
            <div className="admin-row-actions"><span className="admin-pill">{state}</span>
              <SuperadminActions label={"Actions for "+(item.title || "Untitled assessment")}
                actions={[...(canEditAssessment(item) ? ["Edit assessment"] : []),
                  ...(item.state==="Published" ? ["Monitor students","View records"] : []),...(canRelease(item) ? ["Release scores"] : [])]}
                onSelect={action=>{
                  if(action==="Edit assessment")startAssessment(item);
                  if(action==="Monitor students")monitor();
                  if(action==="View records")openRecords(item.id);
                  if(action==="Release scores")setDialog({name:"Release scores",assessment:item});
                }}/>
            </div>
          </div>;
        })}{!assessments.some(item=>item.subject===subject) && <EmptyState kind="assessments"/>}</div>
      </AdminCard>;
      break;
    case "Records":
      content=<>
        <AdminCard className="admin-record-filters"><AdminLabel>Filter &amp; export</AdminLabel><div>
          {recordFields.map((field,index)=><AdminField label={["Grade level","Strand","Section","Subject","Assessment"][index]} key={field}>
            <select value={recordFilters[field]} onChange={event=>filterRecords(field,event.target.value)}><option value="">All</option>
              {field==="assessment" ? recordAssessments.map(item=><option key={item.id} value={item.id}>{item.title} · {classTitle(catalog[item.subject])}</option>) :
                field==="subject" ? recordOptions(index).map(row=><option key={row.subject} value={row.subject}>{classTitle(row.entry)}</option>) :
                [...new Set(recordOptions(index).map(row=>row[field]))].filter(Boolean).map(value=><option key={value}>{value}</option>)}
            </select>
          </AdminField>)}
          <AdminButton tone="success" disabled={!records.length} onClick={()=>open("Export records")}>Download CSV Spreadsheet</AdminButton>
        </div></AdminCard>
        <AdminCard><AdminLabel>Live data</AdminLabel><h2>Preview Results</h2>
          {records.length>0 && <div className="admin-record-scroll" role="region" aria-label="Assessment results" tabIndex={0}>
            <table className="admin-table"><thead><tr>{["Student","Subject","Assessment","Score","Status"].map(value=><th scope="col" key={value}>{value}</th>)}</tr></thead>
              <tbody>{records.map(({id,name,entry,title,score,state})=><tr key={id}><th scope="row">{name}</th><td>{classTitle(entry)}</td><td>{title}</td><td>{score}</td><td><span className="admin-pill">{state}</span></td></tr>)}</tbody></table>
          </div>}
          {!records.length && <EmptyState kind="records"/>}
        </AdminCard>
      </>;
      break;
    case "Profile":
      content=<>
        <AdminCard className="admin-profile">
          <span className="admin-avatar" aria-hidden="true">{facultyName.split(/\s+/).slice(0,2).map(part=>part[0]).join("").toUpperCase() || "AD"}</span>
          <div><h2>{facultyName || "Admin account"}</h2>{email && <p>{email}</p>}</div>
          <span className="admin-pill">{demo ? "Demo workspace" : account?.emailVerified ? "Verified" : "Pending verification"}</span>
        </AdminCard>
        <div className="admin-grid portal-profile-panels">
          <ProfileInformation profile={account?.profile} email={email} role="Admin" status={account ? "Active" : "Demo workspace"}
            uuid={account?.user_uuid} verified={account?.emailVerified} onVerification={()=>open("Email Verification")}/>
          <div className="admin-stack">
            <AdminCard className="portal-profile-support"><PortalPanelHeading label="System status" title="Offline & Sync"/>
              <PortalDetails rows={[["Edge Hub",hub?.name || "No Hub snapshot available"],["Cloud Sync",sync.lastSyncedAt ? "Last synced: "+timestamp(sync.lastSyncedAt)+" PHT" : "No sync run this session"],
                ["Pending Sync",sync.pending ? sync.pending+" waiting" : "No pending records"],["Failed Sync",sync.failed]]}/>
              <AdminButton tone="primary" aria-haspopup="dialog" disabled={!sync.pending} onClick={()=>open("Sync pending records")}>Sync All</AdminButton>
            </AdminCard>
            <AdminCard><PortalPanelHeading label="Security & access" title="Account Settings"/>
              <div className="admin-rows">
                {accountSettings.filter(([label])=>label!=="Email Verification").map(([label,description])=><PortalSetting key={label} label={label} description={description} onClick={()=>open(label)} dialog/>)}
                <PortalSetting label="Exemption requests" description={teacherRequests.filter(item=>!item.approvedAt).length+" awaiting review"}
                  onClick={()=>open("Exemption requests")} dialog/>
              </div>
              <ProfileActionButtons onReport={issue} onSignOut={onRequestLogout}/>
            </AdminCard>
          </div>
        </div>
      </>;
      break;
    case "Exam Monitor":
      content=<>{monitorNavigation}<div className="admin-grid admin-monitor">
        <AdminCard className="admin-live exam-monitor-summary">
          <PortalPanelHeading label="Assessment" title={monitorAssessment?.title || "Assessment monitor"}/>
          {monitorAssessment ? <>
            <div className="exam-monitor-context">
              <span>{classTitle(catalog[monitorAssessment.subject])}</span>
              <MonitorStatus status={monitorStatus}/>
            </div>
            <div className="exam-monitor-progress"><span>{submittedCount} of {enrollment} students submitted</span>{progress}</div>
            <AdminStats values={monitorStats} onSelect={showExamPreview}/>
            {canViewTabActivity && <p className="exam-monitor-note">{studentsWithTabActivity} {studentsWithTabActivity===1 ? "student" : "students"} with tab-hidden events</p>}
            <div className="admin-buttons">
              {canRelease(monitorAssessment) && <AdminButton tone="primary" onClick={()=>setDialog({name:"Release scores",assessment:monitorAssessment})}>Release scores</AdminButton>}
              {closeExam}
            </div>
          </> : <EmptyState kind="monitor"/>}
        </AdminCard>
        <AdminCard className="admin-monitor-list">
          <PortalPanelHeading label={visibleMonitorStudents.length+" of "+enrollment+" students"} title="Student roster"/>
          {tabs(["All","Submitted","In progress","Not started","Locked","Unlocked"],examFilter,setExamFilter)}
          <div className="admin-rows">{visibleMonitorStudents.map(student=><AdminStudent key={student.number} student={student} detail={student.detail}>
              <div className="admin-row-actions">{student.status==="Locked" && <AdminButton tone="primary" onClick={()=>
                setDialog({name:"Unlock Student",student,assessment:monitorAssessment,choices:[monitorAssessment]})}>Unlock</AdminButton>}<MonitorStatus status={student.status}/></div>
            </AdminStudent>)}
            {!visibleMonitorStudents.length && <p>No students in this view.</p>}
          </div>
        </AdminCard>
      </div></>;
      break;
    case "Tab Switching":
      content=<>{monitorNavigation}
        <TabSwitchingPage key={monitorAssessment?.id} assessment={monitorAssessment} assessments={tabAssessments}
          catalog={catalog} students={monitorStudents} activity={tabActivity} clock={clock}
          onAssessment={setMonitorId} onReview={reviewTabEvent}/>
      </>;
      break;
    case "Notifications":
      content=<NotificationFeed items={notifications.items} topic="Classroom, support, and sync updates" filter={notificationFilter}
        onFilter={setNotificationFilter} onReadAll={notifications.markAllRead}
        onClear={()=>open("Clear notifications")} onOpen={item=>{
          notifications.markRead(item.id);
          if(item.assessmentId){setMonitorId(item.assessmentId);go("Exam Monitor");setExamFilter(item.monitorFilter || "All");}
          else if(item.recordsId)openRecords(item.recordsId);
          else if(item.requestId){go("Profile");setDialog({name:"Review exemption request",request:teacherRequests.find(request=>request.id===item.requestId)});}
          else if(item.label)go("Profile");
        }}/>;
      break;
    case "Upload material":
      content=<>{back("Home","Home")}{intro("Upload material","Share a PDF with your class through the Hub.")}
        <form className="admin-grid admin-editor" onSubmit={publishMaterial}>
          <AdminCard><AdminLabel>Material details</AdminLabel><MultiClassTarget classes={catalog} values={materialTargets} onChange={setMaterialTargets}/><AdminField label="Material title" name="title" maxLength={99} value={materialTitle} onChange={event=>setMaterialTitle(event.target.value)} required/><AdminField label="Description"><textarea name="description" maxLength={500}/></AdminField></AdminCard>
          <div className="admin-stack"><AdminCard><AdminLabel>PDF documents</AdminLabel><p>Up to 3 PDFs, 20 MB each.</p>
            {files.map((item,index)=><div className="material-actions" key={index}><p>{item.name} · {(item.size/1024**2).toFixed(1)} MB</p>
              <AdminButton tone="plain" aria-label={"Remove "+item.name} onClick={()=>setFiles(items=>items.filter((_,i)=>i!==index))}>Remove</AdminButton>
            </div>)}
            <div className="admin-buttons">
              <label className="admin-material-file">{files.length ? "Replace files" : "Choose PDF files"}
                <input className="visually-hidden" type="file" multiple accept=".pdf,application/pdf" onChange={event=>chooseMaterialFiles(event,false)}/>
              </label>
              {files.length>0 && files.length<3 && <label className="admin-material-file admin-material-add">Add files
                <input className="visually-hidden" type="file" multiple accept=".pdf,application/pdf" onChange={event=>chooseMaterialFiles(event,true)}/>
              </label>}
            </div>
          </AdminCard>
          {files.length>0 && materials.some(item=>materialTargets.includes(item.subject)&&item.title===trimmedTitle)&&
            <p className="admin-inset">Publishing will replace the files on the existing material with this title.</p>}
          <AdminButton type="submit" tone="primary">Publish material</AdminButton><AdminButton tone="plain" onClick={()=>go(selectedClass ? "Modules" : "Classes")}>Cancel</AdminButton></div>
        </form></>;
      break;
    case "New assessment":
      content=<AssessmentEditor initial={editingAssessment} catalog={catalog} subject={activeClasses.some(item=>item.index===subject) ? subject : null}
        onSave={storeAssessment} onExit={()=>go("Assessments")}/>;
      break;
    case "Material preview":
      content=<>{intro("Material preview",preview?.title)}<div className="admin-grid admin-editor">
        <AdminCard>{preview?.file ? <MaterialViewer key={preview.file.name} file={preview.file} defaultOpen/> : <EmptyState kind="modules"/>}</AdminCard>
        <div className="admin-stack"><p className="admin-inset">{currentMaterial?.visible?"Visible to students":"Hidden from students"}</p>
          {preview?.files?.length>1 && <AdminField label="View attachment"><select value={preview.files.indexOf(preview.file)} onChange={event=>setPreview({...preview,file:preview.files[Number(event.target.value)]})}>
            {preview.files.map((item,index)=><option key={index} value={index}>{item.name}</option>)}
          </select></AdminField>}
          {currentMaterial && <AdminButton tone="soft" onClick={()=>setMaterials(items=>items.map(item=>
            item===currentMaterial ? {...item,visible:!item.visible} : item))}>
            {currentMaterial.visible?"Hide from students":"Show to students"}
          </AdminButton>}
          <AdminButton tone="plain" onClick={()=>go("Modules")}>Back to modules</AdminButton></div>
      </div></>;
      break;
  }

  return <div className="admin-shell" data-admin-page={page}>
    <nav className="admin-nav" aria-label="Admin navigation">
      <button type="button" className="admin-mark" onClick={()=>go("Home")} aria-label="Admin home"><img src="/assets/paez-rail-mark.png" alt=""/></button>
      <div className="admin-nav-primary">{["Home","Classes","Records"].map(nav)}</div>
      <div className="admin-nav-account">
        <button type="button" className="admin-nav-logout" aria-label="Sign out" aria-haspopup="dialog" onClick={onRequestLogout}>
          <img src="/assets/paez-nav-logout.svg" alt=""/>
        </button>
        {nav("Profile")}
      </div>
    </nav>
    <main className="admin-main">
      <WorkspaceHeader portal="Admin Portal" title={title} unread={notifications.unread}
        current={page==="Notifications"} onOpen={()=>go("Notifications")}/>
      {classWorkspace && <div className="admin-class-tabs">{back("All subjects","Classes")}{tabs(adminClassTabs,page,go)}</div>}
      <div key={page} className="portal-page-content">{content}</div>
    </main>
    <dialog className={dialog?.name==="Clear notifications" ? "portal-dialog" : "admin-dialog"} ref={dialogRef} onCancel={()=>setDialog(null)} aria-labelledby={dialog?.name==="Clear notifications" ? "clear-notifications-title" : "admin-dialog-title"}>
      {dialog?.name==="Create class" ? <CreateClassForm classes={catalog} onCancel={()=>setDialog(null)} onCreate={entry=>{
        setCatalog(items=>[...items,[...entry.slice(0,5),{...entry[5],faculty:facultyName,facultyKey:email}]]);log("Created class",classTitle(entry));setDialog(null);
      }}/> : ["Generate access code","Issue Exemption Token"].includes(dialog?.name) ? <AccessCodeForm key={dialog.request?.id || dialog.name}
        classes={catalog} assessments={assessments} subject={dialog.request?.subject ?? subject}
        student={dialog.student} request={dialog.request}
        initialKind={dialog.name==="Issue Exemption Token" ? "makeup" : "pin"} onCancel={()=>setDialog(dialog.request ? {name:"Review exemption request",request:dialog.request} : null)}
        onGenerate={async data=>{
          const code=await issueCode(data);
          complete(data.kind==="makeup" ? "Exemption token ready" : "Access code ready",{
            code,data,detail:classTitle(catalog[data.subject])+" · "+(assessments.find(item=>item.id===data.assessmentId)?.title || "Class session")+
              " · "+timestamp(data.start)+" – "+timestamp(data.end)+" PHT"
          });
        }}/> : dialog?.name==="Exemption requests" ? <>
        <h2 id="admin-dialog-title">Exemption requests</h2>
        {teacherRequests.length ? <div className="admin-rows">{teacherRequests.map(request=><PortalSetting key={request.id}
          icon="paez-records.svg" label={request.studentName} description={classTitle(catalog[request.subject])+" · "+(request.approvedAt ? "Approved" : "Awaiting review")}
          onClick={()=>setDialog({name:"Review exemption request",request})} dialog/>)}</div> : <p>No exemption requests yet.</p>}
        <AdminButton tone="plain" onClick={()=>setDialog(null)}>Done</AdminButton>
      </> : dialog?.name==="Review exemption request" && dialog.request ? <ExemptionReview request={dialog.request}
        entry={catalog[dialog.request.subject]} assessment={assessments.find(item=>item.id===dialog.request.assessmentId)}
        onBack={()=>open("Exemption requests")} onGenerate={()=>setDialog({name:"Issue Exemption Token",request:dialog.request})}/> :
      dialog?.name==="Release scores" ? <>
        <h2 id="admin-dialog-title">Release scores?</h2><p>Students will be able to view their scores for {dialog.assessment.title}.</p>
        <div className="admin-buttons"><AdminButton tone="plain" onClick={()=>setDialog(null)}>Cancel</AdminButton>
          <AdminButton tone="primary" onClick={()=>releaseScores(dialog.assessment)}>Release scores</AdminButton></div>
      </> : dialog?.name==="Clear notifications" ? <ClearNotifications onCancel={()=>setDialog(null)}
        onConfirm={()=>{notifications.clear();setDialog(null);}}/> : dialog?.name==="Exam Monitor" ? <>
        <h2 id="admin-dialog-title">Exam Monitor</h2>
        <p><strong>{dialog.filter} · {dialog.total}</strong></p>
        <p>{examTitle} · {classTitle(catalog[monitorAssessment?.subject ?? 0])}</p>
        {["Submitted","In progress"].includes(dialog.filter) && <p>Students in this preview</p>}
        {monitorStudents.filter(student=>student.status===dialog.filter).map(student=>
          <p key={student.number}>{student.name} · {student.detail.replace(/^Submitted · /,"").replace(/^Not started$/,"Awaiting start")}</p>)}
        <button type="button" className="admin-button admin-monitor-preview-action" onClick={()=>{setMonitorId(monitorAssessment?.id);go("Exam Monitor");setExamFilter(dialog.filter);}}>Open full monitor</button>
        <AdminButton tone="plain" onClick={()=>setDialog(null)}>Close</AdminButton>
      </> : dialog?.name==="Sync pending records" ? <>
        <AdminLabel>Admin Portal</AdminLabel>
        <h2 id="admin-dialog-title">Sync pending records?</h2>
        <p>Send the {sync.pending} pending records to the cloud in this preview.</p>
        <div className="admin-buttons">
          <AdminButton tone="plain" onClick={()=>setDialog(null)}>Cancel</AdminButton>
          <AdminButton tone="primary" disabled={!sync.pending} onClick={()=>{onSyncPending();setDialog(null);setStatus("Pending records synchronized.");}}>Start sync</AdminButton>
        </div>
      </> : accountSettings.some(([name])=>name===dialog?.name) ? <>
        <h2 id="admin-dialog-title">{dialog.name}</h2>
        <AccountSettings key={dialog.name} kind={dialog.name} account={account} email={email} verify={verifyActor} onSave={(changes)=>{
          updateAccount(changes,dialog.name);
          setDialog(null);
          setStatus("Account settings updated.");
        }} onClose={()=>setDialog(null)}/>
      </> : dialog && <><AdminLabel>Admin Portal</AdminLabel><h2 id="admin-dialog-title">{dialog.name}</h2>
        <AdminDialogBody dialog={dialog} classLabel={dialog.name==="Export records" ?
          classTitle(catalog[recordFilters.subject || recordedAssessment?.subject]) || "All matching classes" :
          dialog.assessment ? classTitle(catalog[dialog.assessment.subject]) : classLabel}
          recordAssessment={assessmentName} examTitle={monitorAssessment?.title} onCancel={()=>setDialog(null)}
          onSendToken={(code,data)=>{
            if(!sendExemptionToken(code,data))return false;
            setDialog(null);
            setStatus("Exemption token sent to the student.");
            return true;
          }}
          onComplete={complete} onGo={go} onExport={exportRecords} onCloseExam={()=>{
            if(monitorAssessment){setAssessments(items=>items.map(item=>item.id===monitorAssessment.id ? {...item,closedAt:Date.now()} : item));log("Closed assessment",monitorAssessment.title);}
          }}
          onUnlock={(student,id)=>{
            const assessment=assessments.find(item=>item.id===id);
            if(!assessment || !ownsClass(assessment.subject))return false;
            if(unlockAssessment(assessment,student.number))return true;
            if(!demo || assessment.id!==demoExamId || !demoClassStudents.some(item=>item.number===student.number && item.status==="Locked") ||
              unlocked.includes(student.number))return false;
            setUnlocked(items=>[...items,student.number]);
            return true;
          }}/>
      </>}
    </dialog>
    {status && <div className="portal-status" role="status">{status}</div>}
  </div>;
}


const assessmentChoices = ["A","B","C","D"];

function AssessmentEditor({initial,catalog,subject,onSave,onExit}) {
  const [step,setStep] = React.useState(0);
  const [draft,setDraft] = React.useState(()=>({
    id:crypto.randomUUID(),title:"",type:assessmentTypes[0],minutes:"30",instructions:"",questions:[],subject,
    start:"",end:"",asynchronous:true,shuffleQuestions:false,shuffleChoices:false,scoring:"uniform",uniformPoints:"1",
    scoreRelease:"immediate",releaseAt:"",...initial,
    targets:initial?.targets || [initial?.subject ?? subject]
  }));
  const [error,setError] = React.useState("");
  const heading = React.useRef(null);
  const points = draft.questions.reduce((sum,question)=>sum+assessmentPoints(draft,question),0);
  const classLabel = classTitle(catalog[draft.subject]);
  const enrollment = draft.targets.reduce((total,index)=>total+(catalog[index]?.[4] || 0),0);
  const totals = draft.questions.length+" "+(draft.questions.length===1 ? "question" : "questions")+" · "+points+" "+(points===1 ? "point" : "points");
  const steps = ["Settings","Questions","Review"];

  React.useEffect(()=>{
    heading.current?.focus({preventScroll:true});
    window.scrollTo(0,0);
  },[step]);

  function update(field,value) {
    setError("");
    setDraft(current=>({...current,[field]:value}));
  }
  function updateQuestion(id,changes) {
    update("questions",draft.questions.map(question=>question.id===id ? {...question,...changes} : question));
  }
  function addQuestion() {
    if(draft.questions.length>=100)return;
    update("questions",[...draft.questions,{id:crypto.randomUUID(),kind:"single",prompt:"",choices:["","","",""],answer:"",points:"1"}]);
  }
  function moveQuestion(index,offset) {
    const questions = [...draft.questions];
    [questions[index],questions[index+offset]] = [questions[index+offset],questions[index]];
    update("questions",questions);
  }
  function changeStep(next) {
    setError("");
    setStep(next);
  }
  function submit(event) {
    event.preventDefault();
    if(!draft.title.trim() || !validWindow(draft.start,draft.end) || draft.targets.some(index=>classLifecycle(catalog[index])!=="Active")) {
      setError("Enter a title, select an active class, and schedule a current or future start time with a later end time.");
      return;
    }
    if(draft.questions.length>100) {
      setError("An assessment can contain up to 100 questions.");
      return;
    }
    if(draft.scoreRelease==="scheduled" && !(scheduleTime(draft.releaseAt)>=scheduleTime(draft.end))) {
      setError("Schedule score release for the assessment end time or later.");
      return;
    }
    if(step===1 && !draft.questions.length) {
      setError("Add at least one question before reviewing.");
      return;
    }
    if(step===1 && draft.questions.some(question=>Array.isArray(question.answer) && !question.answer.length)) {
      setError("Select at least one correct option for each multiple-response question.");
      return;
    }
    if(step===2) onSave(draft,true);
    else changeStep(step+1);
  }

  return <section className="admin-stack assessment-editor" aria-labelledby="assessment-editor-heading">
    <div className="admin-buttons assessment-editor-top">
      <AdminButton tone="admin-back" onClick={onExit}>‹ Assessments</AdminButton>
      {initial?.state!=="Published" && <AdminButton tone="plain" disabled={!catalog[draft.subject]} onClick={()=>onSave(draft,false)}>Save draft</AdminButton>}
    </div>
    <ol className="assessment-steps" aria-label="Assessment creation progress">
      {steps.map((label,index)=><li key={label} aria-current={step===index ? "step" : undefined}>
        {index<step ? <button type="button" onClick={()=>changeStep(index)}>{label}</button> : label}
      </li>)}
    </ol>
    <form className="admin-grid admin-editor" onSubmit={submit}>
      <div className="admin-stack">
        <AdminCard>
          <AdminLabel>{classLabel}</AdminLabel>
          <h2 id="assessment-editor-heading" tabIndex={-1} ref={heading}>{["Assessment settings","Build questions","Review and publish"][step]}</h2>
          {step===0 && <>
            <MultiClassTarget classes={catalog} values={draft.targets} onChange={values=>{
              setError("");
              setDraft(current=>({...current,targets:values,subject:values[0]}));
            }}/>
            <AdminField label="Assessment title" required maxLength={99} value={draft.title} onChange={event=>update("title",event.target.value)}/>
            <AdminField label="Type"><select value={draft.type} onChange={event=>update("type",event.target.value)}>{assessmentTypes.map(type=><option key={type}>{type}</option>)}</select></AdminField>
            <AdminField label="Instructions"><textarea maxLength={500} value={draft.instructions} onChange={event=>update("instructions",event.target.value)}/></AdminField>
            <ScheduleFields start={draft.start} end={draft.end} onStart={event=>update("start",event.target.value)} onEnd={event=>update("end",event.target.value)}/>
            <fieldset className="assessment-delivery">
              <legend>Delivery options</legend>
              <label className="spec-choice"><input type="checkbox" checked={draft.asynchronous} onChange={event=>update("asynchronous",event.target.checked)}/> <span>Asynchronous assessment</span></label>
              {draft.asynchronous && <AdminField label="Time limit (minutes)" type="number" min="1" max="300" step="1" required value={draft.minutes} onChange={event=>update("minutes",event.target.value)}/>}
              <label className="spec-choice"><input type="checkbox" checked={draft.shuffleQuestions} onChange={event=>update("shuffleQuestions",event.target.checked)}/> <span>Shuffle questions</span></label>
              <label className="spec-choice"><input type="checkbox" checked={draft.shuffleChoices} onChange={event=>update("shuffleChoices",event.target.checked)}/> <span>Shuffle answer options</span></label>
            </fieldset>
            <AdminField label="Scoring"><select value={draft.scoring} onChange={event=>update("scoring",event.target.value)}><option value="uniform">Uniform points</option><option value="custom">Per-question points</option></select></AdminField>
            {draft.scoring==="uniform" && <AdminField label="Points per question" type="number" min="1" step="1" required value={draft.uniformPoints} onChange={event=>update("uniformPoints",event.target.value)}/>}
            <AdminField label="Score release"><select value={draft.scoreRelease} onChange={event=>update("scoreRelease",event.target.value)}>
              {Object.entries(releaseLabels).map(([key,label])=><option value={key} key={key}>{label}</option>)}
            </select></AdminField>
            {draft.scoreRelease==="scheduled" && <AdminField label="Release date and time (PHT)" type="datetime-local" required
              min={draft.end || manilaDateTime()} value={draft.releaseAt} onChange={event=>update("releaseAt",event.target.value)}/>}
          </>}
          {step===1 && <p>{totals}</p>}
          {step===2 && <><h3>{draft.title.trim()}</h3><p>{draft.type} · {draft.asynchronous ? draft.minutes+" minutes · " : ""}{totals}</p><p>{timestamp(scheduleTime(draft.start))} – {timestamp(scheduleTime(draft.end))} PHT</p>
            <p>Score release · {releaseLabels[draft.scoreRelease]}{draft.scoreRelease==="scheduled" && " · "+timestamp(scheduleTime(draft.releaseAt))+" PHT"}</p>
            {draft.instructions.trim() && <p className="assessment-instructions">{draft.instructions.trim()}</p>}</>}
        </AdminCard>
        {step===1 && <>
          {draft.questions.map((question,index)=><AdminCard key={question.id} className="assessment-question">
            <div className="admin-buttons assessment-question-header">
              <h3>Question {index+1}</h3>
              <div className="admin-buttons">
                <AdminButton tone="plain" aria-label={"Move question "+(index+1)+" up"} disabled={index===0} onClick={()=>moveQuestion(index,-1)}>↑</AdminButton>
                <AdminButton tone="plain" aria-label={"Move question "+(index+1)+" down"} disabled={index===draft.questions.length-1} onClick={()=>moveQuestion(index,1)}>↓</AdminButton>
                <AdminButton tone="danger" onClick={()=>update("questions",draft.questions.filter(item=>item.id!==question.id))}>Remove</AdminButton>
              </div>
            </div>
            <AdminField label="Question text" required pattern=".*\S.*" value={question.prompt} onChange={event=>updateQuestion(question.id,{prompt:event.target.value})}/>
            <AdminField label="Question type"><select value={question.kind || "single"} onChange={event=>{
              const kind=event.target.value;
              updateQuestion(question.id,{kind,choices:kind==="boolean" ? ["True","False"] : kind==="text" ? [] : ["","","",""],answer:kind==="multiple" ? [] : ""});
            }}>{Object.entries(questionTypes).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></AdminField>
            <QuestionAnswerEditor question={question} update={changes=>updateQuestion(question.id,changes)}/>
            {draft.scoring==="custom" && <AdminField label="Points" type="number" min="1" step="1" required value={question.points} onChange={event=>updateQuestion(question.id,{points:event.target.value})}/>}
          </AdminCard>)}
          <AdminButton tone="outline" disabled={draft.questions.length>=100} onClick={addQuestion}>+ Add question</AdminButton>
        </>}
        {step===2 && <AdminCard className="assessment-preview">
          <h3>Student preview</h3>
          <ol>{draft.questions.map(question=><li key={question.id}>
            <strong>{question.prompt.trim()}</strong><small>{questionTypes[question.kind || "single"]} · {assessmentPoints(draft,question)} points</small>
            {question.choices.length>0 && <ol type="A">{question.choices.map((choice,index)=><li key={index}>{choice.trim()}</li>)}</ol>}
          </li>)}</ol>
        </AdminCard>}
      </div>
      <div className="admin-stack">
        <AdminCard>
          <h3>{step===2 ? "Publish to selected classes" : "Assessment summary"}</h3>
          {draft.targets.filter(index=>catalog[index]).map(index=><p key={index}>{classTitle(catalog[index])}</p>)}
          <p>{enrollment} enrolled students</p>
          <p>{totals}</p>
          {step===2 && <p>Students can start during the scheduled window.</p>}
        </AdminCard>
        {error && <p className="assessment-error" role="alert">{error}</p>}
        <AdminButton type="submit" tone="primary">{["Continue to questions","Review assessment",initial?.state==="Published" ? "Save changes" : "Publish assessment"][step]}</AdminButton>
        {step>0 && <AdminButton tone="plain" onClick={()=>changeStep(step-1)}>{step===1 ? "Back to settings" : "Back to questions"}</AdminButton>}
      </div>
    </form>
  </section>;
}

function ExemptionReview({request,entry,assessment,onBack,onGenerate}) {
  const [attachment,setAttachment]=React.useState("");
  React.useEffect(()=>{
    if(!request.file)return;
    const url=URL.createObjectURL(request.file);
    setAttachment(url);
    return ()=>URL.revokeObjectURL(url);
  },[request.file]);
  return <section className="spec-form">
    <h2 id="admin-dialog-title">Review exemption request</h2>
    <PortalDetails compact rows={[["Student",request.studentName],["Grade level",request.academic.grade],["Strand",request.academic.strand],
      ["Section",request.academic.section],["Subject",entry?.[1]],["Assessment",assessment?.title],
      ["Requested",timestamp(request.time)+" PHT"],["Status",request.approvedAt ? "Approved" : "Awaiting review"]]}/>
    <div className="admin-inset"><strong>Reason</strong><p>{request.reason}</p></div>
    {attachment && <a className="admin-button plain" href={attachment} download={request.file.name}>Download {request.file.name}</a>}
    <div className="admin-buttons"><AdminButton tone="plain" onClick={onBack}>Back to requests</AdminButton>
      {!request.approvedAt && <AdminButton tone="primary" disabled={!assessment || classLifecycle(entry)!=="Active"} onClick={onGenerate}>Generate token</AdminButton>}</div>
  </section>;
}

function AdminDialogBody({dialog,classLabel,recordAssessment,examTitle,onCancel,onComplete,onGo,onExport,onCloseExam,onUnlock,onSendToken}) {
  const {name,student,value} = dialog;
  const [copyStatus,setCopyStatus] = React.useState("");
  React.useEffect(()=>setCopyStatus(""),[dialog]);
  const form = (fields,action,submit,tone="primary") => <form onSubmit={event=>{event.preventDefault();action(new FormData(event.currentTarget));}}>
    {fields}<div className="admin-buttons"><AdminButton tone="plain" onClick={onCancel}>Cancel</AdminButton><AdminButton type="submit" tone={tone}>{submit}</AdminButton></div>
  </form>;
  const summary = student && <p className="admin-inset"><strong>{student.name}</strong><br/>{student.number} · {classLabel}</p>;
  switch(name) {
    case "Access code ready":
    case "Exemption token ready":
      return <><p>{value.detail}</p><output>{value.code}</output><div className="admin-buttons">
        <AdminButton tone="plain" onClick={async()=>{try{await navigator.clipboard.writeText(value.code);setCopyStatus("Copied");}catch{setCopyStatus("Select the code to copy it.");}}}>Copy code</AdminButton>
        {name==="Exemption token ready" && value.data.studentKey && <AdminButton tone="primary"
          onClick={()=>{if(!onSendToken(value.code,value.data))setCopyStatus("This token is no longer available to send.");}}>Send &amp; notify student</AdminButton>}
        <AdminButton tone="plain" onClick={onCancel}>Done</AdminButton>
      </div><small role="status">{copyStatus}</small></>;
    case "Close examination":
      return form(<p>Close {examTitle}? Students will no longer be able to start it.</p>,
        ()=>{onCloseExam();onComplete("Examination closed",examTitle);},"Close examination","danger filled");
    case "Unlock Student":
      return dialog.choices.length ? form(<>{summary}<p>Allow this student to resume their assessment.</p>
        <AdminField label="Assessment"><select name="assessment" defaultValue={dialog.assessment?.id || ""} required>
          <option value="" disabled>Select assessment</option>{dialog.choices.map(item=><option key={item.id} value={item.id}>{item.title}</option>)}
        </select></AdminField>{copyStatus && <p role="alert">{copyStatus}</p>}</>,
        data=>onUnlock(student,data.get("assessment")) ? onComplete("Student unlocked",student.name) : setCopyStatus("This attempt is no longer locked."),
        "Unlock student") : <>{summary}<p>This student has no locked assessments in this class.</p><AdminButton tone="plain" onClick={onCancel}>Done</AdminButton></>;
    case "Contact":
      return <>{summary}<AdminLabel>Email address</AdminLabel>
        {student.email ? <a className="admin-button plain" href={"mailto:"+student.email}>{student.email}</a> : <p>No email address on file.</p>}
        <div className="admin-buttons"><AdminButton onClick={onCancel}>Done</AdminButton></div></>;
    case "Export records":
      return form(<><p className="admin-inset">{classLabel}<br/>{recordAssessment}<br/>CSV spreadsheet</p><AdminField label="Export format"><select name="format"><option value="records">Assessment records</option><option value="SF5-preview">SF5 preview</option><option value="SF10-preview">SF10 preview</option></select></AdminField><p>Includes grade, section, subject, assessment, student, score, and status.</p></>,onExport,"Download CSV");
    case "Network Configuration":
      return form(<><p>Configure the connection to the classroom Hub.</p><AdminField label="Hub address" type="text" placeholder="paez-hub.local" required/><AdminField label="Port" type="number" min="1" max="65535" defaultValue="443" required/></>,
        ()=>onComplete("Network configuration checked","The form passed validation in this preview."),"Connect & sync");
    default:
      return <><p className="admin-inset">{value}</p><div className="admin-buttons">
        <AdminButton tone="primary" onClick={()=>{
          if(name==="Material published")onGo("Modules");
          else if(name==="Assessment published")onGo("Assessments");
          else onCancel();
        }}>Done</AdminButton>
      </div></>;
  }
}

