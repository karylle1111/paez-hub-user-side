const adminClasses = [
  ["PC","Pre-Calculus","STEM-A","PRECAL-101",30],
  ["GP","General Physics 1","STEM-A","PHYS-101",30],
  ["GC","General Chemistry 1","STEM-B","CHEM-101",32],
  ["BM","Business Mathematics","ABM-A","BMATH-101",28],
].map(entry=>[...entry,{grade:"Grade 11",strand:entry[2].split("-")[0],createdAt:Date.now()}]);
const adminStudents = [
  ["MA","Alcantara, Mark","Submitted","Submitted · 10:42 AM"],
  ["RB","Bautista, Rina","In progress","Question 14 of 20"],
  ["JC","Cruz, Jevon","Submitted","Submitted · 10:51 AM"],
  ["AD","Dela Cruz, Anna","In progress","Question 9 of 20"],
  ["KM","Ramos, Karylle","Submitted","Submitted · 10:38 AM"],
  ["PR","Reyes, Paolo","Locked","Switched apps 3 times"],
  ["LS","Santiago, Lea","Not started","Not started"],
  ["JV","Villanueva, Joel","In progress","Question 17 of 20"],
].map(([initials,name,status,detail],index)=>({initials,name,status,detail,number:"2024-00"+(110+index)+"-MN-0"}));
const adminResults = [["Ramos, K.",100,"Passed"],["Reyes, P.",92,"Passed"],["Cruz, J.",85,"Passed"],["Santiago, L.",58,"Failed"],["Villanueva, J.","–","Missing"]];
const adminUpdates = [
  ["Exam submissions","Midterm Examination is in progress","18 of 30 students have submitted · Pre-Calculus · STEM-A","Open exam monitor","Exam Monitor","5 min ago"],
  ["Security flag","A student switched tabs during the exam","Reyes, Paolo switched apps 3 times.","View in monitor","Exam Monitor","12 min ago"],
  ["Sync","3 items are waiting to sync","Connect the Hub to the internet, then select Sync All.","Go to Sync All","Profile","1 hr ago"],
  ["Results","Sync completed","Grades and attendance were backed up to the cloud.","View records","Records","1 day ago"],
  ["Modules","Functions and Their Graphs.pdf was uploaded","Now visible to students in Pre-Calculus · STEM-A.","Open modules","Modules","1 day ago"],
];
const adminIcon = {
  Home:"nav-home",Classes:"nav-classes",Records:"records",Profile:"nav-profile",
  Notifications:"bell","Generate Access Code":"key","Upload Material":"plus","New Assessment":"assessment",
};
const adminClassTabs = ["Students","Modules","Assessments"];
const adminAttendanceStates = [["Present","present"],["Late","late"],["Absent","absent"]];
const adminInitialAttendance = ["Present","Present","Late","Present","Present","Absent","Present","Late"];

function adminAttendanceTotals(attendance) {
  const rosterTotal = adminClasses[0][4];
  return adminAttendanceStates.map(([label,tone])=>[
    label,
    attendance.filter(value=>value===label).length + (label==="Present" ? rosterTotal-attendance.length : 0),
    tone,
  ]);
}

function AdminIcon({name}) {
  return <img alt="" className="admin-icon" src={"/assets/paez-"+adminIcon[name]+".svg"}/>;
}
function AdminButton({children, onClick, tone="", type="button", ...props}) {
  return <button type={type} className={"admin-button "+tone} onClick={onClick} {...props}>{children}</button>;
}
function AdminCard({children, className=""}) {
  return <section className={"admin-card "+className}>{children}</section>;
}
function AdminLabel({children}) { return <p className="admin-label">{children}</p>; }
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
        {rows.map(item=><article key={item.id} className={item.unread ? "unread" : ""}><small>{item.category}</small><time>{item.time}</time><strong>{item.title}</strong><p>{item.detail}</p><button type="button" onClick={()=>onOpen(item)}>{item.label} &rsaquo;</button></article>)}
      </AdminCard>;
    })}</div> : <AdminCard>No {filter==="Unread" ? "unread " : ""}notifications.</AdminCard>}
  </section>;
}
function AdminPortal({sync,onSyncPending,onRequestLogout,catalog,setCatalog,assessments,setAssessments,materials,setMaterials,results,accounts,facultyName,issue,log,issueCode,account,email,verifyActor,updateAccount}) {
  const [page,setPage] = React.useState("Home");
  const [subject,setSubject] = React.useState(0);
  const [query,setQuery] = React.useState("");
  const [selected,setSelected] = React.useState(null);
  const [dialog,setDialog] = React.useState(null);
  const [status,setStatus] = React.useState("");
  const [closed,setClosed] = React.useState(false);
  const [unlocked,setUnlocked] = React.useState([]);
  const [examFilter,setExamFilter] = React.useState("All");
  const [notificationFilter,setNotificationFilter] = React.useState("All");
  const [unread,setUnread] = React.useState(3);
  const [cleared,setCleared] = React.useState(false);
  const [recordAssessment,setRecordAssessment] = React.useState("Midterm Examination");
  const [files,setFiles] = React.useState([]);
  const [materialTarget,setMaterialTarget] = React.useState(0);
  const [materialTitle,setMaterialTitle] = React.useState("");
  const [preview,setPreview] = React.useState(null);
  const [previewUrl,setPreviewUrl] = React.useState("");
  const [editingAssessment,setEditingAssessment] = React.useState(null);
  const dialogRef = React.useRef(null);
  const title = page==="Students" && selected ? "Student actions" : page;
  const [,className,section,classCode] = catalog[subject];
  const classLabel = className+" · "+section;
  const classWorkspace = adminClassTabs.includes(page);
  const activeNav = classWorkspace || ["Upload material","New assessment","Material preview"].includes(page) ? "Classes" : page==="Exam Monitor" ? "Home" : page;
  const recordedAssessment=assessments.find(item=>item.id===recordAssessment);
  const assessmentName=recordedAssessment?.title || recordAssessment;
  const records = recordedAssessment?.subject===subject ? Object.entries(results).flatMap(([student,items])=>{
    const result=items[recordAssessment];
    return result ? [[accounts[student]?.name || "Demo student",result.score+"/"+result.total,result.expired ? "Timed out" : "Submitted"]] : [];
  }) : subject===0 && recordAssessment==="Midterm Examination" ? adminResults : [];
  const examTitle = "Midterm Examination - "+(closed?"Closed":"Active");
  const trimmedTitle = materialTitle.trim();
  const currentMaterial = materials.find(item=>item.title===preview?.title && item.subject===preview?.subject);
  const monitorStudents = adminStudents.map(student=>unlocked.includes(student.number)
    ? {...student,status:"In progress",detail:"Session unlocked"} : student);

  React.useEffect(()=>{
    if(dialog && !dialogRef.current.open) dialogRef.current.showModal();
    if(!dialog && dialogRef.current.open) dialogRef.current.close();
  },[dialog]);
  React.useEffect(()=>{
    if(!preview?.file) { setPreviewUrl(""); return; }
    const url=URL.createObjectURL(preview.file);
    setPreviewUrl(url);
    return ()=>URL.revokeObjectURL(url);
  },[preview]);
  React.useEffect(()=>{
    if(!status) return;
    const timer=setTimeout(()=>setStatus(""),3800);
    return ()=>clearTimeout(timer);
  },[status]);

  function go(next) {
    if(next==="Upload material") {
      setFiles([]);
      setMaterialTarget(subject);
      setMaterialTitle("");
    }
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
    setRecordAssessment("Midterm Examination");
  }
  const recordGrade=catalog[subject][5].grade;
  const recordClasses=catalog.map((entry,index)=>({entry,index})).filter(({entry})=>["Active","Archived"].includes(classLifecycle(entry)));
  function exportRecords(fields) {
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
    if(!trimmedTitle || classLifecycle(catalog[materialTarget])!=="Active") {setStatus("Enter a material title and select an active class.");return;}
    try {
      const headers=await Promise.all(files.map(file=>file.slice(0,5).text()));
      if(headers.some(header=>header!=="%PDF-")) {setStatus("Each attachment must be a valid PDF file.");return;}
    } catch {setStatus("Could not read the selected files.");return;}
    const material = {title:trimmedTitle,description:fields.get("description").trim(),files,file:files[0],visible:true,subject:materialTarget};
    setMaterials(items=>[material,...items.filter(item=>item.title!==material.title || item.subject!==materialTarget)]);
    setPreview(material);
    setSubject(materialTarget);
    log("Uploaded material",material.title+" · "+classTitle(catalog[materialTarget]));
    complete("Material published",material.title);
  }
  function startAssessment(item) {
    setEditingAssessment(item || null);
    go("New assessment");
  }
  function storeAssessment(draft,publish) {
    const assessment = {
      ...draft,
      title:draft.title.trim(),
      state:publish ? "Published" : "Draft",
      grade:publish ? "0% submitted" : "–"
    };
    setAssessments(items=>{
      const index=items.findIndex(item=>item.id===assessment.id || item===editingAssessment);
      return index<0 ? [...items,assessment] : items.map((item,i)=>i===index ? assessment : item);
    });
    setEditingAssessment(assessment);
    setSubject(assessment.subject);
    if(publish) {
      log("Published assessment",assessment.title+" · "+classTitle(catalog[assessment.subject]));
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
  const progress = <progress value="18" max="30" aria-label="Students who submitted"/>;
  const monitorStats = [["Submitted",18,"present"],["In progress",8+unlocked.length],["Not started",3],["Locked",1-unlocked.length,"absent"]];
  const showExamPreview = (filter,total)=>setDialog({name:"Exam Monitor",filter,total});
  const closeExam = <AdminButton tone="danger" disabled={closed} onClick={()=>open("Close examination")}>Force Close Exam</AdminButton>;
  const quickActions = [["Generate Access Code",()=>open("Generate access code")],["Upload Material",()=>go("Upload material")],["New Assessment",()=>startAssessment()]];
  const nav = name => <button key={name} type="button" onClick={()=>go(name)} aria-current={activeNav===name?"page":undefined}>
    <span><AdminIcon name={name}/></span>{name}</button>;
  const studentActions = student => <div className="admin-student-actions">
    {["Issue Exemption Token","Unlock Student","Contact"].map(name=><AdminButton key={name} onClick={()=>open(name,student)}>{name}</AdminButton>)}
  </div>;
  const profileSettings = [
    ["Edit Account Information","Update your name, gender, or birthdate"],
    ["Email Verification",account?.emailVerified ? "Verified" : "Verify Now (pending verification)"],
    ["Security Questions","Used for offline password recovery"],
    ["Change Password","Update your account password"]
  ];
  const intro = (heading,description) => <AdminCard className="admin-intro"><h2>{heading}</h2><p>{description}</p></AdminCard>;
  let content;
  switch(page) {
    case "Home":
      content=<>
        <AdminCard className="admin-hero"><div><AdminLabel>Active Session</AdminLabel><h2>Pre-Calculus</h2><p><span>Section: STEM-A</span><span>Schedule: 10:00 AM - 11:30 AM</span></p></div></AdminCard>
        <div className="admin-home-columns">
          <div className="admin-stack">
          <AdminCard className="admin-quick"><AdminLabel>Quick actions</AdminLabel><div>
            {quickActions.map(([name,action])=><AdminButton key={name} onClick={action}><span><AdminIcon name={name}/></span>{name}</AdminButton>)}
          </div></AdminCard>
          <AdminCard className="admin-live"><AdminLabel>Live assessment status</AdminLabel><h2>{examTitle}</h2>{progress}<p className="admin-mobile-only">18 / 30 Students Submitted</p>
            <div className="admin-desktop-only"><AdminStats values={monitorStats} onSelect={showExamPreview}/></div>
            <div className="admin-buttons">
            <AdminButton onClick={()=>go("Exam Monitor")}>Monitor students</AdminButton>{closeExam}
          </div></AdminCard>
          </div>
          <div className="admin-desktop-only"><AdminCard>
            <AdminLabel>Today's attendance</AdminLabel>
            <h2>Pre-Calculus · STEM-A</h2>
            <AdminStats values={adminAttendanceTotals(adminInitialAttendance)}/>
          </AdminCard></div>
        </div>
      </>;
      break;
    case "Classes":
      content=<><div><AdminButton tone="primary" onClick={()=>open("Create class")}>Create class</AdminButton></div><div className="admin-grid admin-classes">{catalog.map((entry,index)=>classLifecycle(entry)==="Active" && <button key={entry[3]} className="admin-class" onClick={()=>{setSubject(index);go("Students");}}>
        <span className="admin-avatar">{entry[0]}</span><div><small>{entry[5].grade} · {entry[2]}</small><h2>{entry[1]}</h2><p>{entry[5].description}</p><p>{entry[5].day} {entry[5].start} {entry[5].end && "– "+entry[5].end}</p><p>{entry[4]} enrolled students</p><p>Class code {entry[3]}</p></div><span className="admin-mobile-only">›</span>
      </button>)}</div></>;
      break;
    case "Students":
      content=<AdminCard className="admin-list admin-students">
        <input className="admin-search" aria-label="Search student name" placeholder="Search student name..." value={query} onChange={event=>{setQuery(event.target.value);setSelected(null);}}/>
        <div className="admin-rows">{(subject===0?adminStudents:[]).filter(student=>student.name.toLowerCase().includes(query.trim().toLowerCase())).map(student=>
          <div className="admin-student-entry" key={student.number}>
            <AdminStudent student={student}><button className="admin-more" aria-label={"Actions for "+student.name} aria-expanded={selected===student} onClick={()=>setSelected(selected===student?null:student)}>···</button></AdminStudent>
            {selected===student && studentActions(student)}
          </div>)}
        {(!subject && !adminStudents.some(student=>student.name.toLowerCase().includes(query.trim().toLowerCase())) || subject!==0) && <p>No students found.</p>}</div>
      </AdminCard>;
      break;
    case "Modules":
      content=<AdminCard className="admin-list admin-resource-list"><AdminButton tone="outline" onClick={()=>go("Upload material")}>+ Upload PDF Material</AdminButton>
        <div className="admin-rows">{materials.filter(item=>item.subject===subject).map(item=><button key={item.title} className="admin-row admin-resource" onClick={()=>{setPreview(item);go("Material preview");}}>
          <strong>{item.title}</strong><span className="admin-pill">{item.visible?"Visible to students":"Hidden from students"}</span></button>)}
          {!materials.some(item=>item.subject===subject) && <p>No materials published.</p>}</div>
      </AdminCard>;
      break;
    case "Assessments":
      content=<AdminCard className="admin-list admin-resource-list"><AdminButton tone="outline" onClick={()=>startAssessment()}>+ New assessment</AdminButton>
        <div className="admin-rows">{assessments.filter(item=>item.subject===subject).map((item,index)=>{
          const isMidterm=!item.id && item.title==="Midterm Examination";
          const state=item.state==="Published" ? Date.now()<scheduleTime(item.start) ? "Scheduled" : Date.now()<scheduleTime(item.end) ? "Active" : "Closed" : isMidterm&&closed ? "Closed" : item.state;
          return <div key={item.id ?? index} className="admin-row admin-resource"><strong>{item.state==="Draft" ? <button type="button" aria-label={"Edit draft: "+(item.title || "Untitled assessment")} onClick={()=>startAssessment(item)}>{item.title || "Untitled assessment"}</button> : isMidterm?<button onClick={()=>go("Exam Monitor")}>{item.title}</button>:item.title}</strong><span className="admin-detail">{item.state==="Draft" ? "Continue editing" : "Grade: "+item.grade}</span><span className="admin-pill">{state}</span></div>;
        })}{!assessments.some(item=>item.subject===subject) && <p>No assessments yet.</p>}</div>
      </AdminCard>;
      break;
    case "Records":
      content=<>
        <AdminCard className="admin-record-filters"><AdminLabel>Filter &amp; export</AdminLabel><div>
          <AdminField label="Grade level"><select value={recordGrade} onChange={event=>selectRecordClass(recordClasses.find(({entry})=>entry[5].grade===event.target.value).index)}>{[...new Set(recordClasses.map(({entry})=>entry[5].grade))].map(grade=><option key={grade}>{grade}</option>)}</select></AdminField>
          <AdminField label="Section"><select value={section} onChange={event=>selectRecordClass(recordClasses.find(({entry})=>entry[5].grade===recordGrade && entry[2]===event.target.value).index)}>{[...new Set(recordClasses.filter(({entry})=>entry[5].grade===recordGrade).map(({entry})=>entry[2]))].map(group=><option key={group}>{group}</option>)}</select></AdminField>
          <AdminField label="Subject"><select value={subject} onChange={event=>selectRecordClass(Number(event.target.value))}>{recordClasses.filter(({entry})=>entry[5].grade===recordGrade && entry[2]===section).map(({entry,index})=><option value={index} key={entry[3]}>{entry[1]}</option>)}</select></AdminField>
          <AdminField label="Assessment"><select value={recordAssessment} onChange={event=>setRecordAssessment(event.target.value)}><option value="Midterm Examination">{subject===0 ? "Midterm Examination" : "Select an assessment"}</option>
            {assessments.filter(item=>item.subject===subject&&item.id&&item.state==="Published").map(item=><option key={item.id} value={item.id}>{item.title}</option>)}</select></AdminField>
          <AdminButton tone="success" onClick={()=>open("Export records")}>Download CSV Spreadsheet</AdminButton>
        </div></AdminCard>
        <AdminCard><AdminLabel>Live data</AdminLabel><h2>Preview Results</h2>
          {records.length>0 && <div className="admin-record-scroll" role="region" aria-label="Assessment results" tabIndex={0}>
            <table className="admin-table"><thead><tr>{["Student","Subject","Assessment","Score","Status"].map(value=><th scope="col" key={value}>{value}</th>)}</tr></thead>
              <tbody>{records.map(([name,score,state],index)=><tr key={index}><th scope="row">{name}</th><td>{className}</td><td>{assessmentName}</td><td>{score}</td><td><span className={"admin-pill "+(state==="Passed"?"present":"")}>{state}</span></td></tr>)}</tbody></table>
          </div>}
          {!records.length && <p>No results for the selected filters.</p>}
        </AdminCard>
      </>;
      break;
    case "Profile":
      content=<>
        <AdminCard className="admin-profile"><span className="admin-avatar">PS</span><div><h2>{facultyName}</h2><p>{email || "Senior High School Department"}</p></div><span className="admin-pill">{account?.emailVerified ? "Verified" : "Pending verification"}</span></AdminCard>
        <div className="admin-grid">
          <AdminCard><AdminLabel>System status</AdminLabel><h2>Offline &amp; Sync</h2><div className="admin-rows">
            {[["Edge Hub","PAEZ-HUB-01"],["Cloud Sync",sync.lastSyncedAt ? "Last synced: "+timestamp(sync.lastSyncedAt)+" PHT" : "No sync run this session"],["Pending Sync",sync.pending ? `${sync.pending} waiting` : "No pending records"],["Failed Sync",sync.failed]].map(([label,value])=><div className="admin-row admin-setting" key={label}><strong>{label}</strong><span>{value}</span></div>)}
          </div><AdminButton tone="primary" aria-haspopup="dialog" disabled={!sync.pending} onClick={()=>open("Sync pending records")}>Sync All</AdminButton></AdminCard>
          <AdminCard><AdminLabel>Security &amp; access</AdminLabel><h2>Account Settings</h2><div className="admin-rows">
            {profileSettings.map(([label,value])=><button className="admin-row admin-setting" key={label} onClick={()=>open(label)}><strong>{label}</strong><span>{value}</span></button>)}
          <button type="button" className="admin-row admin-setting" onClick={issue}><strong>Report an issue</strong><span>Send a bug report or feedback</span></button>
          </div><AdminButton tone="danger filled admin-desktop-logout" onClick={onRequestLogout}>Sign out</AdminButton></AdminCard>
        </div><div className="admin-mobile-only"><AdminButton tone="danger filled" onClick={onRequestLogout}>Sign out</AdminButton></div>
      </>;
      break;
    case "Exam Monitor":
      content=<>{back("Home","Home")}<div className="admin-grid admin-monitor">
        <AdminCard className="admin-live"><AdminLabel>Live assessment status</AdminLabel><h2>{examTitle}</h2>{progress}<p>18 / 30 Students Submitted</p>
          <AdminStats values={monitorStats} onSelect={showExamPreview}/>
          <div className="admin-desktop-only">{closeExam}</div>
        </AdminCard>
        <AdminCard className="admin-monitor-list">{tabs(["All","Submitted","In progress","Not started","Locked"],examFilter,setExamFilter)}
          <div className="admin-rows">{monitorStudents
            .filter(student=>examFilter==="All" || student.status===examFilter).map(student=><AdminStudent key={student.number} student={student} detail={student.detail}>
              <div className="admin-row-actions">{student.status==="Locked" && <AdminButton tone="primary" onClick={()=>open("Unlock Student",student)}>Unlock</AdminButton>}<span className={"admin-pill "+(student.status==="Locked"?"absent":student.status==="Submitted"?"present":"")}>{student.status}</span></div>
            </AdminStudent>)}
            {examFilter==="Locked" && unlocked.includes(adminStudents[5].number) && <p>No locked students.</p>}
          </div>
        </AdminCard>
      </div><div className="admin-mobile-only admin-center">{closeExam}</div></>;
      break;
    case "Notifications":
      content=<NotificationFeed items={cleared ? [] : adminUpdates.map(([category,title,detail,label,destination,time],index)=>({
        id:title,category,title:category==="Sync" && !sync.pending ? "Pending records synchronized" : title,
        detail:category==="Sync" && !sync.pending ? "The shared queue has no pending records." : detail,
        label:category==="Sync" ? "View sync status" : label,destination,time,group:index<3 ? "Today" : "Yesterday",unread:index<3 && unread>0
      }))} topic="about your classes" filter={notificationFilter} onFilter={setNotificationFilter} onReadAll={()=>setUnread(0)}
        onClear={()=>open("Clear notifications")} onOpen={({destination})=>{if(destination==="Modules")setSubject(0);go(destination);}}/>;
      break;
    case "Upload material":
      content=<>{back("Home","Home")}{intro("Upload material","Share a PDF with your class through the Hub.")}
        <form className="admin-grid admin-editor" onSubmit={publishMaterial}>
          <AdminCard><AdminLabel>Material details</AdminLabel><ClassTarget classes={catalog} value={materialTarget} onChange={setMaterialTarget}/><AdminField label="Material title" name="title" maxLength={99} value={materialTitle} onChange={event=>setMaterialTitle(event.target.value)} required/><AdminField label="Description"><textarea name="description" maxLength={500}/></AdminField></AdminCard>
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
          {files.length>0 && materials.some(item=>item.subject===materialTarget&&item.title===trimmedTitle)&&
            <p className="admin-inset">Publishing will replace the files on the existing material with this title.</p>}
          <AdminButton type="submit" tone="primary">Publish material</AdminButton><AdminButton tone="soft" onClick={()=>go("Modules")}>Cancel</AdminButton></div>
        </form></>;
      break;
    case "New assessment":
      content=<AssessmentEditor initial={editingAssessment} catalog={catalog} subject={subject}
        onSave={storeAssessment} onExit={()=>go("Assessments")}/>;
      break;
    case "Material preview":
      content=<>{intro("Material preview",preview?.title)}<div className="admin-grid admin-editor">
        <AdminCard>{preview?.file ? <>{previewUrl && <object className="admin-pdf" data={previewUrl} type="application/pdf" aria-label={preview.title}><a href={previewUrl} download={preview.title}>Download PDF</a></object>}</> :
          preview?.title==="Functions and Their Graphs.pdf" ? <><AdminLabel>PDF · Page 1 of 1</AdminLabel><AdminLabel>Pre-Calculus</AdminLabel><h2>Functions and Their Graphs</h2><p>STEM-A · Learning reference</p>
          <h3>01 What is a function?</h3><p>A function assigns each input exactly one output. The domain is the set of allowed inputs; the range is the set of resulting outputs.</p>
          <p className="admin-inset">Example<br/>f(x) = 2x + 3<br/>When x = 4, f(4) = 11.</p><h3>02 Reading a graph</h3><p>The horizontal axis shows the input x. The vertical axis shows the output f(x).</p><h3>03 Check your understanding</h3><p>Find the domain of f(x) = 1 / (x − 2). Explain why x = 2 is excluded.</p></> :
          <p>No PDF is attached to this sample material.</p>}</AdminCard>
        <div className="admin-stack"><p className="admin-inset">{currentMaterial?.visible?"Visible to students":"Hidden from students"}</p>
          {preview?.files?.length>1 && <AdminField label="View attachment"><select value={preview.files.indexOf(preview.file)} onChange={event=>setPreview({...preview,file:preview.files[Number(event.target.value)]})}>
            {preview.files.map((item,index)=><option key={index} value={index}>{item.name}</option>)}
          </select></AdminField>}
          {currentMaterial && <AdminButton tone="soft" onClick={()=>setMaterials(items=>items.map(item=>
            item===currentMaterial ? {...item,visible:!item.visible} : item))}>
            {currentMaterial.visible?"Hide from students":"Show to students"}
          </AdminButton>}
          <AdminButton tone="primary" onClick={()=>go("Modules")}>Back to modules</AdminButton></div>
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
      <header className="admin-header">
        <span className="admin-mobile-mark"><img src="/assets/paez-mobile-mark.svg" alt=""/></span>
        <div><p>Admin Portal</p><h1>{title}</h1></div>
        <div className="admin-header-actions">
          <NotificationBell unread={unread} current={page==="Notifications"} onOpen={()=>go("Notifications")}/>
        </div>
      </header>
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
        onConfirm={()=>{setUnread(0);setCleared(true);setDialog(null);}}/> : dialog?.name==="Exam Monitor" ? <>
        <h2 id="admin-dialog-title">Exam Monitor</h2>
        <p><strong>{dialog.filter} · {dialog.total}</strong></p>
        <p>Midterm Examination · Pre-Calculus STEM-A</p>
        {["Submitted","In progress"].includes(dialog.filter) && <p>Students in this preview</p>}
        {monitorStudents.filter(student=>student.status===dialog.filter).map(student=>
          <p key={student.number}>{student.name} · {student.detail.replace(/^Submitted · /,"").replace(/^Not started$/,"Awaiting start")}</p>)}
        <button type="button" className="superadmin-confirm admin-monitor-preview-action" onClick={()=>{go("Exam Monitor");setExamFilter(dialog.filter);}}>Open full monitor</button>
        <button type="button" className="superadmin-row" onClick={()=>setDialog(null)}>Close</button>
      </> : dialog?.name==="Sync pending records" ? <>
        <AdminLabel>Admin Portal</AdminLabel>
        <h2 id="admin-dialog-title">Sync pending records?</h2>
        <p>Send the {sync.pending} pending records to the cloud in this preview.</p>
        <div className="admin-buttons">
          <AdminButton onClick={()=>setDialog(null)}>Cancel</AdminButton>
          <AdminButton tone="primary" disabled={!sync.pending} onClick={()=>{onSyncPending();setDialog(null);setStatus("Pending records synchronized.");}}>Start sync</AdminButton>
        </div>
      </> : profileSettings.some(([name])=>name===dialog?.name) ? <>
        <h2 id="admin-dialog-title">{dialog.name}</h2>
        <AdminAccountSettings kind={dialog.name} account={account} email={email} verify={verifyActor} onSave={(changes)=>{
          updateAccount(changes,dialog.name);
          setDialog(null);
          setStatus("Account settings updated.");
        }} onClose={()=>setDialog(null)}/>
      </> : dialog && <><AdminLabel>Admin Portal</AdminLabel><h2 id="admin-dialog-title">{dialog.name}</h2>
        <AdminDialogBody dialog={dialog} classLabel={classLabel} recordAssessment={assessmentName} onCancel={()=>setDialog(null)}
          onComplete={complete} onGo={go} onExport={exportRecords} onCloseExam={()=>setClosed(true)}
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
    start:"",end:"",asynchronous:true,shuffleQuestions:false,shuffleChoices:false,scoring:"uniform",uniformPoints:"1",...initial
  }));
  const [error,setError] = React.useState("");
  const heading = React.useRef(null);
  const points = draft.questions.reduce((sum,question)=>sum+assessmentPoints(draft,question),0);
  const classLabel = classTitle(catalog[draft.subject]);
  const enrollment = catalog[draft.subject][4];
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
    if(!draft.title.trim() || !validWindow(draft.start,draft.end) || classLifecycle(catalog[draft.subject])!=="Active") {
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
      <AdminButton tone="soft" onClick={()=>onSave(draft,false)}>Save draft</AdminButton>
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
            <ClassTarget classes={catalog} value={draft.subject} onChange={value=>update("subject",value)}/>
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
                <AdminButton tone="soft" aria-label={"Move question "+(index+1)+" up"} disabled={index===0} onClick={()=>moveQuestion(index,-1)}>↑</AdminButton>
                <AdminButton tone="soft" aria-label={"Move question "+(index+1)+" down"} disabled={index===draft.questions.length-1} onClick={()=>moveQuestion(index,1)}>↓</AdminButton>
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
          <h3>{step===2 ? "Publish to this class" : "Assessment summary"}</h3>
          <p>{classLabel}<br/>{enrollment} enrolled students</p>
          <p>{totals}</p>
          {step===2 && <p>Students can start during the scheduled window.</p>}
        </AdminCard>
        {error && <p className="assessment-error" role="alert">{error}</p>}
        <AdminButton type="submit" tone="primary">{["Continue to questions","Review assessment","Publish assessment"][step]}</AdminButton>
        {step>0 && <AdminButton tone="soft" onClick={()=>changeStep(step-1)}>{step===1 ? "Back to settings" : "Back to questions"}</AdminButton>}
      </div>
    </form>
  </section>;
}

function AdminDialogBody({dialog,classLabel,recordAssessment,onCancel,onComplete,onGo,onExport,onCloseExam,onUnlock}) {
  const {name,student,value} = dialog;
  const [copyStatus,setCopyStatus] = React.useState("");
  React.useEffect(()=>setCopyStatus(""),[dialog]);
  const form = (fields,action,submit,tone="primary") => <form onSubmit={event=>{event.preventDefault();action(new FormData(event.currentTarget));}}>
    {fields}<div className="admin-buttons"><AdminButton onClick={onCancel}>Cancel</AdminButton><AdminButton type="submit" tone={tone}>{submit}</AdminButton></div>
  </form>;
  const summary = student && <p className="admin-inset"><strong>{student.name}</strong><br/>{student.number} · {classLabel}</p>;
  switch(name) {
    case "Access code ready":
    case "Exemption token ready":
      return <><p>{value.detail}</p><output>{value.code}</output><div className="admin-buttons">
        <AdminButton onClick={async()=>{try{await navigator.clipboard.writeText(value.code);setCopyStatus("Copied");}catch{setCopyStatus("Select the code to copy it.");}}}>Copy code</AdminButton><AdminButton tone="primary" onClick={onCancel}>Done</AdminButton>
      </div><small role="status">{copyStatus}</small></>;
    case "Close examination":
      return form(<><p>Close the Midterm Examination for Pre-Calculus · STEM-A?</p><p className="admin-inset">18 of 30 students have submitted. This ends the active examination in this preview.</p></>,
        ()=>{onCloseExam();onComplete("Examination closed","Midterm Examination · Pre-Calculus · STEM-A");},"Close examination","danger filled");
    case "Unlock Student":
      return form(<>{summary}<p>{student.status==="Locked"?"Allow this student to resume the examination.":"This student has no locked examination in this preview."}</p></>,
        ()=>{onUnlock(student);onComplete("Student unlocked",student.name);},"Unlock student");
    case "Contact": {
      const [last,first] = student.name.split(", ");
      const address = (first+"."+last).toLowerCase().replaceAll(" ","")+"@earist.edu.ph";
      return <>{summary}<AdminLabel>Institutional email</AdminLabel><a className="admin-button soft" href={"mailto:"+address}>{address}</a><div className="admin-buttons"><AdminButton onClick={onCancel}>Done</AdminButton></div></>;
    }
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

