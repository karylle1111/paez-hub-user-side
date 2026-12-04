const demoClasses = [
  ["IT","IT Core – Networking","STEM-A","NET-101",9],
  ["GP","General Physics 1","STEM-A","PHYS-101",0],
  ["GC","General Chemistry 1","STEM-B","CHEM-101",0],
  ["BM","Business Mathematics","ABM-A","BMATH-101",0],
].map((entry,index)=>[...entry,{grade:"Grade 11",strand:entry[2].split("-")[0],
  faculty:index===0 ? "Prof. Jaime Santos" : undefined,description:index===0 ? "Learn the basics of IP addressing and routing." : undefined,
  createdAt:Date.now()}]);
const demoClassStudents = [
  ["MA","Alcantara, Mark","Submitted","Submitted · 10:42 AM"],
  ["RB","Bautista, Rina","In progress","Question 14 of 20"],
  ["JC","Cruz, Jevon","Submitted","Submitted · 10:51 AM"],
  ["AD","Dela Cruz, Anna","In progress","Question 9 of 20"],
  ["KM","Ramos, Karylle","Submitted","Submitted · 10:38 AM"],
  ["PR","Reyes, Paolo","Locked","Switched apps 3 times"],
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
  "Invite staff":"paez-plus.svg"
};
function PortalSetting({label,description,onClick,dialog=false}) {
  return <button className="portal-setting" type="button" onClick={onClick} aria-haspopup={dialog ? "dialog" : undefined}>
    <span className="portal-setting-icon"><img src={"/assets/"+settingIcons[label]} alt=""/></span>
    <span className="portal-setting-copy"><strong>{label}</strong><small>{description}</small></span>
    <span className="portal-chevron" aria-hidden="true"/>
  </button>;
}
function PortalDetails({rows}) {
  return <dl className="portal-details">{rows.map(([label,value])=><div key={label}>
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
    <PortalDetails rows={rows.map(([label,value])=>[label,value || "—"])}/>
    <PortalSetting label="Email Verification" description={verified ? "Email address verified" : "Review your email verification status"} onClick={onVerification} dialog/>
  </AdminCard>;
}
function AdminField({label,children,...props}) {
  return <label className="admin-field"><span>{label}</span>{children || <input {...props}/>}</label>;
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

function NotificationBell({unread,current,onOpen}) {
  return <button type="button" className="admin-notifications-button" aria-label={unread ? "Notifications, "+unread+" unread" : "Notifications"} aria-current={current ? "page" : undefined} onClick={onOpen}><AdminIcon name="Notifications"/></button>;
}
function WorkspaceHeader({portal,title,unread,current,onOpen,onHome,nodeProps}) {
  const mark=<img src="/assets/paez-rail-mark.png" alt=""/>;
  return React.createElement("header", {
    ...nodeProps,
    className:["admin-header","portal-header",nodeProps?.className].filter(Boolean).join(" ")
  },
  onHome ? <button type="button" className="admin-mobile-mark" aria-label="Portal home" onClick={onHome}>{mark}</button> :
    <span className="admin-mobile-mark">{mark}</span>,
  <div className="portal-header-identity"><p>{portal}</p><h1>{title}</h1></div>,
  <div className="admin-header-actions"><NotificationBell unread={unread} current={current} onOpen={onOpen}/></div>);
}
function useNotificationFeed(entries,scope) {
  const [history,setHistory]=React.useState({});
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
    <AdminCard className="admin-hero admin-updates"><div><AdminLabel>Your updates</AdminLabel><h2>Stay in the loop.</h2><p>You have {unread} unread {unread===1 ? "notification" : "notifications"} {topic}.</p></div></AdminCard>
    <div className="admin-toolbar"><div className="admin-tabs">{["All","Unread"].map(label=><AdminButton key={label} aria-pressed={filter===label} tone={filter===label ? "primary" : ""} onClick={()=>onFilter(label)}>{label}</AdminButton>)}</div>
      <div className="admin-buttons"><AdminButton tone="plain" disabled={!unread} onClick={onReadAll}>Mark all as read</AdminButton><AdminButton tone="plain" disabled={!items.length} onClick={onClear}>Clear all</AdminButton></div>
    </div>
    {visible.length ? <div className="admin-grid">{[...new Set(visible.map(item=>item.group))].map(group=>{
      const rows=visible.filter(item=>item.group===group);
      const count=rows.filter(item=>item.unread).length;
      return <AdminCard className="admin-notifications" key={group}><div><h2>{group}</h2><small>{count ? count+" unread" : "Already read"}</small></div>
        {rows.map(item=><article key={item.id} className={item.unread ? "unread" : ""}><small>{item.category}</small><time>{item.time}</time><strong>{item.title}</strong><p>{item.detail}</p><AdminButton tone="plain" onClick={()=>onOpen(item)}>{item.label} &rsaquo;</AdminButton></article>)}
      </AdminCard>;
    })}</div> : <AdminCard>No {filter==="Unread" ? "unread " : ""}notifications.</AdminCard>}
  </section>;
}
function AdminPortal({demo,hub,sync,onSyncPending,onRequestLogout,catalog,setCatalog,assessments,setAssessments,materials,setMaterials,results,accounts,memberships,accessCodes,clock,inProgress,issue,log,issueCode,account,email,verifyActor,updateAccount}) {
  const [page,setPage] = React.useState("Home");
  const [subject,setSubject] = React.useState(0);
  const [query,setQuery] = React.useState("");
  const [selected,setSelected] = React.useState(null);
  const [dialog,setDialog] = React.useState(null);
  const [status,setStatus] = React.useState("");
  const [unlocked,setUnlocked] = React.useState([]);
  const [examFilter,setExamFilter] = React.useState("All");
  const [notificationFilter,setNotificationFilter] = React.useState("All");
  const [recordAssessment,setRecordAssessment] = React.useState(demo ? demoExamId : "");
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
  const [,className,section,classCode] = selectedClass || [];
  const recordStrand=selectedClass?.[5].strand;
  const classLabel = classTitle(selectedClass);
  const activeClasses=catalog.map((entry,index)=>({entry,index})).filter(({entry})=>classLifecycle(entry,clock)==="Active");
  const classWorkspace = adminClassTabs.includes(page);
  const activeNav = classWorkspace || ["Upload material","New assessment","Material preview"].includes(page) ? "Classes" : page==="Exam Monitor" ? "Home" : page;
  const recordedAssessment=assessments.find(item=>item.id===recordAssessment);
  const assessmentName=recordedAssessment?.title || recordAssessment;
  const records = recordedAssessment?.subject===subject ? Object.entries(results).flatMap(([student,items])=>{
    const result=items[recordAssessment];
    const sampleName=demo ? demoClassStudents.find(item=>item.number===student)?.name : undefined;
    return result ? [[accounts[student]?.name || sampleName || (demo && student==="demo" ? demoStudent.name : student),
      result.score+"/"+result.total,result.expired ? "Timed out" : "Submitted"]] : [];
  }) : [];
  const liveAssessments=assessments.filter(item=>item.state==="Published" && classLifecycle(catalog[item.subject],clock)==="Active" &&
    clock>=scheduleTime(item.start) && clock<assessmentClosing(item));
  const monitorAssessment=(page==="Home" ? null : assessments.find(item=>item.id===monitorId)) || liveAssessments[0];
  const activeCode=Object.values(accessCodes).find(code=>code.kind==="pin" && clock>=code.start && clock<code.end && classLifecycle(catalog[code.subject],clock)==="Active");
  const sessionClass=catalog[liveAssessments[0]?.subject ?? activeCode?.subject];
  const examTitle=monitorAssessment ? monitorAssessment.title+" · "+(liveAssessments.includes(monitorAssessment) ? "Active" :
    clock>=assessmentClosing(monitorAssessment) ? "Closed" : "Scheduled") : "Assessment monitor";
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
    const locked=demo && monitorAssessment.id===demoExamId && student.status==="Locked" && !unlocked.includes(student.number);
    const inSession=inProgress[monitorAssessment.id]?.includes(student.number) ||
      (demo && monitorAssessment.id===demoExamId && unlocked.includes(student.number));
    const state=result ? "Submitted" : locked ? "Locked" : inSession ? "In progress" : "Not started";
    return {...student,status:state,detail:result ? result.score+"/"+result.total : locked ? student.detail : state};
  }) : [];
  const adminUpdates=assessments.filter(item=>item.state==="Published").flatMap(item=>{
    const submissions=Object.values(results).flatMap(entries=>entries[item.id] ? [entries[item.id]] : []);
    if(!submissions.length)return [];
    const time=Math.max(...submissions.map(result=>result.submittedAt));
    if(!Number.isFinite(time))return [];
    return [{id:JSON.stringify([item.id,time,submissions.length]),category:"Assessment submissions",title:item.title,
      detail:submissions.length+(submissions.length===1 ? " student submitted" : " students submitted")+" · "+classTitle(catalog[item.subject]),
      label:"Open assessment monitor",group:postedDate(time),time:timestamp(time)+" PHT",assessmentId:item.id,sortTime:time}];
  }).sort((a,b)=>b.sortTime-a.sortTime);
  if(sync.failed)adminUpdates.unshift({id:"failed-sync-"+sync.failed,category:"Synchronization",title:"Sync needs review",
    detail:sync.failed+(sync.failed===1 ? " record failed to sync." : " records failed to sync."),label:"View sync status",group:"Updates"});
  const notifications=useNotificationFeed(adminUpdates,email);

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
  function selectRecordClass(index) {
    setSubject(index);
    setRecordAssessment(demo && index===0 ? demoExamId : "");
  }
  const recordGrade=selectedClass?.[5].grade;
  const recordClasses=catalog.map((entry,index)=>({entry,index})).filter(({entry})=>["Active","Archived"].includes(classLifecycle(entry)));
  function exportRecords(fields) {
    if(!records.length)return;
    const format=fields.get("format");
    const csv = ["Grade,Section,Subject,Assessment,Student,Score,Status",...records.map(([name,score,state])=>
      [recordGrade,section,className,assessmentName,name,score,state].map(csvCell).join(","))].join("\r\n");
    const url = URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
    const link = document.createElement("a");
    link.href=url;
    link.download=classCode+"-"+format+".csv";
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    setDialog(null);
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
  function storeAssessment(draft,publish) {
    const {targets,...fields}=draft;
    if(publish && targets.some(index=>classLifecycle(catalog[index])!=="Active"))return;
    const assessment = {
      ...fields,
      ...(publish ? {} : {targets}),
      title:draft.title.trim(),
      state:publish ? "Published" : "Draft"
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
  const quickActions = [["Generate Access Code",()=>open("Generate access code")],["Upload Material",()=>go("Upload material")],["New Assessment",()=>startAssessment()]];
  const nav = name => <button key={name} type="button" onClick={()=>go(name)} aria-current={activeNav===name?"page":undefined}>
    <span><AdminIcon name={name}/></span>{name}</button>;
  const studentActions = student => <div className="admin-student-actions">
    {["Issue Exemption Token","Unlock Student","Contact"].map(name=><AdminButton key={name} onClick={()=>open(name,student)}>{name}</AdminButton>)}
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
            <AdminButton tone="plain" onClick={()=>{setMonitorId(monitorAssessment.id);go("Exam Monitor");}}>Monitor students</AdminButton>{closeExam}
          </div></> : <EmptyState kind="monitor"/>}</AdminCard>
        </div>
      </>;
      break;
    case "Classes":
      content=<><div><AdminButton tone="primary" onClick={()=>open("Create class")}>Create class</AdminButton></div><div className="admin-grid admin-classes">{catalog.map((entry,index)=>classLifecycle(entry)==="Active" && <button key={entry[3]} className="admin-class" onClick={()=>{setSubject(index);go("Students");}}>
        <span className="admin-avatar">{entry[0]}</span><div><small>{entry[5].grade} · {entry[5].strand} · {entry[2]}</small><h2>{entry[1]}</h2>{entry[5].description && <p>{entry[5].description}</p>}{entry[5].day && <p>{entry[5].day} · {entry[5].start}–{entry[5].end} PHT</p>}<p>{entry[4]} enrolled students</p><p>Class code {entry[3]}</p></div><span className="admin-mobile-only">›</span>
      </button>)}</div>{!activeClasses.length && <AdminCard><EmptyState kind="classes"/></AdminCard>}</>;
      break;
    case "Students":
      content=<AdminCard className="admin-list admin-students">
        <input className="admin-search" aria-label="Search student name" placeholder="Search student name..." value={query} onChange={event=>{setQuery(event.target.value);setSelected(null);}}/>
        <div className="admin-rows">{visibleRoster.map(student=>
          <div className="admin-student-entry" key={student.number}>
            <AdminStudent student={student}><button className="admin-more" aria-label={"Actions for "+student.name} aria-expanded={selected===student} onClick={()=>setSelected(selected===student?null:student)}>···</button></AdminStudent>
            {selected===student && studentActions(student)}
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
          return <div key={item.id ?? index} className="admin-row admin-resource"><strong>{item.state==="Draft" ? <button type="button" aria-label={"Edit draft: "+(item.title || "Untitled assessment")} onClick={()=>startAssessment(item)}>{item.title || "Untitled assessment"}</button> :
            item.state==="Published" ? <button type="button" onClick={()=>{setMonitorId(item.id || null);go("Exam Monitor");}}>{item.title}</button> : item.title}</strong><span className="admin-detail">{item.state==="Draft" ? "Continue editing" : item.type}</span><span className="admin-pill">{state}</span></div>;
        })}{!assessments.some(item=>item.subject===subject) && <EmptyState kind="assessments"/>}</div>
      </AdminCard>;
      break;
    case "Records":
      content=<>
        <AdminCard className="admin-record-filters"><AdminLabel>Filter &amp; export</AdminLabel><div>
          <AdminField label="Grade level"><select value={recordGrade || ""} onChange={event=>selectRecordClass(recordClasses.find(({entry})=>entry[5].grade===event.target.value).index)}><option value="" disabled>Select grade</option>{schoolGrades.map(grade=><option key={grade} disabled={!recordClasses.some(({entry})=>entry[5].grade===grade)}>{grade}</option>)}</select></AdminField>
          <AdminField label="Strand"><select value={recordStrand || ""} onChange={event=>selectRecordClass(recordClasses.find(({entry})=>entry[5].grade===recordGrade && entry[5].strand===event.target.value).index)}><option value="" disabled>Select strand</option>{schoolStrands.map(strand=><option key={strand} disabled={!recordClasses.some(({entry})=>entry[5].grade===recordGrade && entry[5].strand===strand)}>{strand}</option>)}</select></AdminField>
          <AdminField label="Section"><select value={section || ""} onChange={event=>selectRecordClass(recordClasses.find(({entry})=>entry[5].grade===recordGrade && entry[5].strand===recordStrand && entry[2]===event.target.value).index)}><option value="" disabled>Select section</option>{[...new Set(recordClasses.filter(({entry})=>entry[5].grade===recordGrade && entry[5].strand===recordStrand).map(({entry})=>entry[2]))].map(group=><option key={group}>{group}</option>)}</select></AdminField>
          <AdminField label="Subject"><select value={selectedClass ? subject : ""} onChange={event=>selectRecordClass(Number(event.target.value))}><option value="" disabled>Select subject</option>{recordClasses.filter(({entry})=>entry[5].grade===recordGrade && entry[5].strand===recordStrand && entry[2]===section).map(({entry,index})=><option value={index} key={entry[3]}>{entry[1]}</option>)}</select></AdminField>
          <AdminField label="Assessment"><select value={recordedAssessment?.subject===subject ? recordAssessment : ""} onChange={event=>setRecordAssessment(event.target.value)}><option value="">Select an assessment</option>
            {assessments.filter(item=>item.subject===subject&&item.id&&item.state==="Published").map(item=><option key={item.id} value={item.id}>{item.title}</option>)}</select></AdminField>
          <AdminButton tone="success" disabled={!records.length} onClick={()=>open("Export records")}>Download CSV Spreadsheet</AdminButton>
        </div></AdminCard>
        <AdminCard><AdminLabel>Live data</AdminLabel><h2>Preview Results</h2>
          {records.length>0 && <div className="admin-record-scroll" role="region" aria-label="Assessment results" tabIndex={0}>
            <table className="admin-table"><thead><tr>{["Student","Subject","Assessment","Score","Status"].map(value=><th scope="col" key={value}>{value}</th>)}</tr></thead>
              <tbody>{records.map(([name,score,state],index)=><tr key={index}><th scope="row">{name}</th><td>{className}</td><td>{assessmentName}</td><td>{score}</td><td><span className={"admin-pill "+(state==="Passed"?"present":"")}>{state}</span></td></tr>)}</tbody></table>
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
              </div>
              <ProfileActionButtons onReport={issue} onSignOut={onRequestLogout}/>
            </AdminCard>
          </div>
        </div>
      </>;
      break;
    case "Exam Monitor":
      content=<>{back("Home","Home")}<div className="admin-grid admin-monitor">
        <AdminCard className="admin-live"><AdminLabel>Live assessment status</AdminLabel><h2>{examTitle}</h2>{progress}<p>{submittedCount} / {enrollment} Students Submitted</p>
          <AdminStats values={monitorStats} onSelect={showExamPreview}/>
          <div className="admin-desktop-only">{closeExam}</div>
        </AdminCard>
        <AdminCard className="admin-monitor-list">{tabs(["All","Submitted","In progress","Not started","Locked"],examFilter,setExamFilter)}
          <div className="admin-rows">{monitorStudents
            .filter(student=>examFilter==="All" || student.status===examFilter).map(student=><AdminStudent key={student.number} student={student} detail={student.detail}>
              <div className="admin-row-actions">{student.status==="Locked" && <AdminButton tone="primary" onClick={()=>open("Unlock Student",student)}>Unlock</AdminButton>}<span className={"admin-pill "+(student.status==="Locked"?"absent":student.status==="Submitted"?"present":"")}>{student.status}</span></div>
            </AdminStudent>)}
            {!monitorStudents.some(student=>examFilter==="All" || student.status===examFilter) && <p>No students in this view.</p>}
          </div>
        </AdminCard>
      </div><div className="admin-mobile-only admin-center">{closeExam}</div></>;
      break;
    case "Notifications":
      content=<NotificationFeed items={notifications.items} topic="about your classes" filter={notificationFilter}
        onFilter={setNotificationFilter} onReadAll={notifications.markAllRead}
        onClear={()=>open("Clear notifications")} onOpen={item=>{
          notifications.markRead(item.id);
          if(item.assessmentId){setMonitorId(item.assessmentId);go("Exam Monitor");}
          else go("Profile");
        }}/>;
      break;
    case "Upload material":
      content=<>{back("Home","Home")}{intro("Upload material","Share a PDF with your class through the Hub.")}
        <form className="admin-grid admin-editor" onSubmit={publishMaterial}>
          <AdminCard><AdminLabel>Material details</AdminLabel><MultiClassTarget classes={catalog} values={materialTargets} onChange={setMaterialTargets}/><AdminField label="Material title" name="title" maxLength={99} value={materialTitle} onChange={event=>setMaterialTitle(event.target.value)} required/><AdminField label="Description"><textarea name="description" maxLength={500}/></AdminField></AdminCard>
          <div className="admin-stack"><AdminCard><AdminLabel>PDF documents</AdminLabel><p>Up to 3 PDFs, 20 MB each.</p>
            {files.map((item,index)=><p key={index}>{item.name} · {(item.size/1024**2).toFixed(1)} MB</p>)}
            <label className="admin-material-file">
              {files.length ? "Replace files" : "Choose PDF files"}
              <input className="visually-hidden" type="file" multiple accept=".pdf,application/pdf" onChange={event=>{
                const next=Array.from(event.target.files);
                if(next.length>3 || next.some(item=>!/\.pdf$/i.test(item.name) || (item.type && item.type!=="application/pdf") || item.size>20971520 || !item.size)){
                  event.target.value="";
                  setFiles([]);
                  setStatus("Choose up to 3 PDF files, each at most 20 MB.");
                  return;
                }
                setFiles(next);
              }}/>
            </label>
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
        setCatalog(items=>[...items,[...entry.slice(0,5),{...entry[5],faculty:facultyName}]]);log("Created class",classTitle(entry));setDialog(null);
      }}/> : ["Generate access code","Issue Exemption Token"].includes(dialog?.name) ? <AccessCodeForm classes={catalog} subject={subject}
        initialKind={dialog.name==="Issue Exemption Token" ? "makeup" : "pin"} onCancel={()=>setDialog(null)} onGenerate={data=>{
        const code=issueCode(data);
        if(code)complete(data.kind==="makeup" ? "Exemption token ready" : "Access code ready",{code,detail:classTitle(catalog[data.subject])+" · "+timestamp(data.start)+" – "+timestamp(data.end)+" PHT"});
        return Boolean(code);
      }}/> : dialog?.name==="Clear notifications" ? <ClearNotifications onCancel={()=>setDialog(null)}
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
        <AdminDialogBody dialog={dialog} classLabel={classLabel} recordAssessment={assessmentName} examTitle={monitorAssessment?.title} onCancel={()=>setDialog(null)}
          onComplete={complete} onGo={go} onExport={exportRecords} onCloseExam={()=>{
            if(monitorAssessment){setAssessments(items=>items.map(item=>item.id===monitorAssessment.id ? {...item,closedAt:Date.now()} : item));log("Closed assessment",monitorAssessment.title);}
          }}
          onUnlock={student=>{if(student.status==="Locked")setUnlocked(items=>items.includes(student.number)?items:[...items,student.number]);}}/>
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
    start:"",end:"",asynchronous:true,shuffleQuestions:false,shuffleChoices:false,scoring:"uniform",uniformPoints:"1",...initial,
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
      <AdminButton tone="plain" disabled={!catalog[draft.subject]} onClick={()=>onSave(draft,false)}>Save draft</AdminButton>
    </div>
    <ol className="assessment-steps" aria-label="Assessment creation progress">
      {steps.map((label,index)=><li key={label} aria-current={step===index ? "step" : undefined}>{label}</li>)}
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
          </>}
          {step===1 && <p>{totals}</p>}
          {step===2 && <><h3>{draft.title.trim()}</h3><p>{draft.type} · {draft.asynchronous ? draft.minutes+" minutes · " : ""}{totals}</p><p>{timestamp(scheduleTime(draft.start))} – {timestamp(scheduleTime(draft.end))} PHT</p>{draft.instructions.trim() && <p className="assessment-instructions">{draft.instructions.trim()}</p>}</>}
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
        <AdminButton type="submit" tone="primary">{["Continue to questions","Review assessment","Publish assessment"][step]}</AdminButton>
        {step>0 && <AdminButton tone="plain" onClick={()=>changeStep(step-1)}>{step===1 ? "Back to settings" : "Back to questions"}</AdminButton>}
      </div>
    </form>
  </section>;
}

function AdminDialogBody({dialog,classLabel,recordAssessment,examTitle,onCancel,onComplete,onGo,onExport,onCloseExam,onUnlock}) {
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
        <AdminButton tone="plain" onClick={async()=>{try{await navigator.clipboard.writeText(value.code);setCopyStatus("Copied");}catch{setCopyStatus("Select the code to copy it.");}}}>Copy code</AdminButton><AdminButton tone="primary" onClick={onCancel}>Done</AdminButton>
      </div><small role="status">{copyStatus}</small></>;
    case "Close examination":
      return form(<p>Close {examTitle}? Students will no longer be able to start it.</p>,
        ()=>{onCloseExam();onComplete("Examination closed",examTitle);},"Close examination","danger filled");
    case "Unlock Student":
      return form(<>{summary}<p>{student.status==="Locked"?"Allow this student to resume the examination.":"This student has no locked examination in this preview."}</p></>,
        ()=>{onUnlock(student);onComplete("Student unlocked",student.name);},"Unlock student");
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

