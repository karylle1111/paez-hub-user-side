const State = React.createContext(null);
const studentUpdates=[
  ["Class announcement","A message from Prof. Santos","Use the class inbox for questions about tasks, modules, and assessments.","Open class inbox","264:1667","10 min ago"],
  ["Tasks","Your class worksheets are due today","Network Topology Worksheet and OSI Model Worksheet · IT Core – Networking","View class tasks","264:1682","1 hr ago"],
  ["Study modules","Network Fundamentals is available","Review your class reading in IT Core – Networking. PDF · 12 pages","Open module","264:1697","2 hr ago"],
  ["Results","Midterm Examination result","You scored 100% · Passed · IT Core – Networking","View result","264:1715","1 day ago"],
  ["Study modules","OSI Model Quick Guide is available","A quick reference for IT Core – Networking. PDF · 8 pages","Open module","264:1729","1 day ago"]
];
const START = "264:16";
const SIGNUP = "264:90";
const HOME = "264:257";
const CLASSES = "264:398";
const EXAM = "264:1139";
const EXAM_REVIEW = "264:1316";
const EXAM_RESULT = "264:1490";
const TASKS = "264:644";
const PROFILE = "264:764";
const ACCOUNT_CREATED = "264:1262";
const STAFF_SETUP = "staff-setup";
const portalSections = {
  [HOME]: HOME,
  [CLASSES]: CLASSES, "264:483": CLASSES, "264:1036": CLASSES, "264:1948": CLASSES,
  "264:2028": CLASSES, "264:2077": CLASSES,
  [TASKS]: TASKS, "264:916": TASKS, [EXAM]: TASKS, "264:1316": TASKS, "264:1490": TASKS,
  [PROFILE]: PROFILE, "264:1766": PROFILE, "264:1806": PROFILE, "264:1863": PROFILE,
  "264:1612": null,
};
const answers = ["264:1196", "264:1200", "264:1204", "264:1209"];
const examAnswerLabels = ["A · Physical layer", "B · Data Link layer", "C · Network layer", "D · Transport layer"];
const modules = new Set(["264:330","264:340","264:578","264:588","264:1697","264:1729"]);
const routeMap = Object.fromEntries(PROTOTYPE.flatMap(([, controls]) =>
  controls.flatMap(([id, , reactions]) => reactions.filter(([trigger]) => trigger === "ON_CLICK").map(([, actions]) => [id, actions[0]]))
));
const specialControls = new Set([
  "264:1642","264:1644","264:1648","264:1649","264:1213",
  "264:638","264:872","264:1006","264:1453","264:1461",...answers,...modules
]);
const contentText = value => React.Children.toArray(value).map(child =>
  typeof child === "string" || typeof child === "number" ? child : child.props ? contentText(child.props.children ?? child.props.slots) : ""
).join(" ").trim();

function Field({ name, children, className, id, isClassCode }) {
  const sample = contentText(children);
  const isPassword = name === "Password Input" || /•/.test(sample);
  const common = {
    className:"field-control",
    "aria-label": isClassCode ? "Class code" : isPassword ? "Password or security answer" : sample || "Input"
  };
  return <div className={className+" field-frame"} data-node-id={id}>
    {name === "Dropdown" ? <select {...common} defaultValue="">
      <option value="" disabled>{sample || "Select a security question"}</option>
      {securityQuestions.map(question=><option key={question}>{question}</option>)}
    </select> : <input {...common} type={isPassword ? "password" : "text"} placeholder={isClassCode ? "Enter class code" : isPassword && /•/.test(sample) ? "Enter a value" : sample}/>}
  </div>;
}

function WorksheetFiles() {
  const { page, worksheets, setWorksheets } = React.useContext(State);
  const entry = worksheets[page];
  const update = value => setWorksheets(items => ({ ...items, [page]:value }));
  if(entry?.sent) return <div className="worksheet-sent"><strong>Worksheet submitted in this demo</strong><span>{entry.file.name}</span></div>;
  return <div className="worksheet-files">
    {entry?.file ? <>
      <strong className="worksheet-filename">{entry.file.name}</strong><span>1 of 1 file attached</span>
      <button type="button" className="worksheet-remove" onClick={() => update(null)}>Remove file</button>
      <button type="button" onClick={() => update({...entry,sent:true})}>Submit worksheet</button>
    </> : <>
      <span>Attach one file to submit your worksheet.</span>
      <label className="worksheet-choose">
        Choose file<input type="file" className="visually-hidden" onChange={e => { const file=e.target.files[0]; if(file) update({file,sent:false}); }}/>
      </label>
    </>}
  </div>;
}

function DesignNode({ tag, props, slots }) {
  const state = React.useContext(State);
  const { page, action, seconds, answer, flag, confirmed, examResult, cleared, unread, filter } = state;
  const id=props["data-node-id"];
  const name=props["data-name"];
  if(name==="Notification Button" || name==="Notifications button")return <div className="admin-header-actions student-notification-trigger"><NotificationBell unread={unread} current={page==="264:1612"} onOpen={state.openNotifications}/></div>;
  if(id==="264:1633")return <NotificationFeed items={cleared ? [] : studentUpdates.map(([category,title,detail,label,id,time],index)=>({
    id,category,title,detail,label,time,group:index<3 ? "Today" : "Yesterday",unread:index<3 && unread>0
  }))} topic="from your class" filter={filter==="all" ? "All" : "Unread"} onFilter={value=>action(value==="All" ? "264:1642" : "264:1644")}
    onReadAll={()=>action("264:1648")} onClear={()=>action("264:1649")} onOpen={item=>action(item.id)}/>;
  if(id==="264:440") {
    return React.createElement(tag,props,
      ...(!state.studentAccount ? React.Children.toArray(slots) : []),
      state.schoolwork);
  }
  if(page===CLASSES && id==="264:438") slots=state.enrolledCount+" ENROLLED";
  if(id==="264:846") return React.createElement(tag,props,...React.Children.toArray(slots),
    <button type="button" className="admin-button soft" aria-haspopup="dialog" onClick={state.openReport}>Report an issue</button>);
  if(id==="264:1614")return null;
  if(name==="Connection status" || ["264:263","264:401","264:486","264:647","264:767","264:1787","264:1844","264:1885","264:1951"].includes(id)) return null;
  if(id==="264:117") return <SignupForm className={props.className} onBack={()=>action("264:118")} onCreate={state.completeSignup}/>;
  if(name==="dark simplified w/ bg" && page!==START && page!==SIGNUP){
    return React.createElement("button", {
      ...props,
      type: "button",
      className: props.className+" portal-home-button",
      "aria-label": "Portal home",
      onClick: state.goHome,
    }, ...React.Children.toArray(slots));
  }
  if(name==="No attachment") return <WorksheetFiles/>;
  if(name==="Text Input"||name==="Password Input"||name==="Dropdown"||name==="Sample input"){
    return <Field id={id} name={name} className={props.className} isClassCode={id==="264:430"||id==="264:1980"}>{slots}</Field>;
  }
  if(name==="Checkbox") return <input type="checkbox" aria-label="Remember me" className="portal-checkbox" data-node-id={id}/>;
  if(page===ACCOUNT_CREATED) {
    if(id==="264:1300") slots=state.signupDetails?.name || slots;
    if(id==="264:1301") return null;
    if(id==="264:1306") slots=state.signupDetails?.username || slots;
  }
  if(state.studentAccount) {
    if(id==="264:798")slots="Date of birth";
    if(id==="264:800")slots=state.studentAccount.birthdate || "\u2014";
    if(id==="264:804")slots="Gmail address";
    if(id==="264:806" || id==="264:883")slots=state.studentAccount.email;
    if(id==="264:879")slots=state.studentAccount.name.split(/\s+/).slice(0,2).map(part=>part[0]).join("").toUpperCase();
    if(id==="264:882")slots=state.studentAccount.name;
    if(id==="264:887")return state.studentAccount.emailVerified ? React.createElement(tag,props,"Email verified") :
      <button type="button" className="admin-button soft" onClick={state.verifyStudentEmail}>Verify email</button>;
  }
  if(name==="Reason input" || /textarea/i.test(name||"")) return <textarea aria-label="Reason" placeholder={contentText(slots)} className="portal-reason"/>;
  if(id==="264:1001"){
    const sample=contentText(slots);
    return React.createElement("input", {
      "data-node-id":id,
      className:"code-input",
      "aria-label":"Exam code",
      placeholder:sample
    });
  }
  if(id==="264:1005") slots="Demo examination code: MIDTERM-DIT34";
  const remaining = Math.floor(seconds/60)+":"+String(seconds%60).padStart(2,"0")+" remaining";
  if(page===EXAM){
    if(id==="264:1186") slots=remaining;
    if(id==="264:1188") props={...props,style:{width:answer ? "100%" : "0%"}};
    if(id==="264:1224"||id==="264:1228") return null;
    if(id==="264:1222") slots=answer ? "1 of 1 questions answered" : "0 of 1 questions answered";
    if(id==="264:1221" && !answer) slots="Select an answer";
    if(id==="264:1216"&&flag) slots="Flagged for review";
    if(answers.includes(id)) props={...props,className:props.className+(id===answer?" exam-answer-selected":" exam-answer-idle"),"aria-pressed":id===answer};
    if(name==="Radio control"){
      const owner={"264:1197":answers[0],"264:1201":answers[1],"264:1205":answers[2],"264:1210":answers[3]}[id];
      props={...props,className:"exam-radio "+(answer===owner?"exam-radio-selected":"exam-radio-idle")};
      slots=[];
    }
  }
  if(page===TASKS){
    if(id==="264:694" && examResult) return null;
    if(id==="264:715" && !examResult) return <p>No examinations submitted this session.</p>;
  }
  if(page===HOME && id==="264:357" && !examResult) return <p>No examinations submitted this session.</p>;
  if(examResult && ["264:369","264:727","264:1546"].includes(id)) slots=examResult.correct ? "100%" : "0%";
  if(examResult && ["264:371","264:729","264:1547"].includes(id)) slots=examResult.correct ? "Passed" : "Failed";
  if(page===EXAM_REVIEW){
    if(["264:1363","264:1431","264:1441","264:1446"].includes(id)) return null;
    if(id==="264:1358") slots="Review answers · "+remaining;
    if(id==="264:1361") slots=(answer ? "1" : "0")+" OF 1 ANSWERED";
    if(id==="264:1362") slots=answer ? "Answer saved" : "No answer selected";
    if(id==="264:1425") slots=answer ? "1 answered" : "0 answered";
    if(id==="264:1426") slots=(answer ? "0" : "1")+" unanswered · "+(flag ? "1" : "0")+" flagged";
    if(id==="264:1439") slots=examAnswerLabels[answers.indexOf(answer)] ?? "Unanswered";
    if(id==="264:1452") slots="Your response will be recorded for this session. You cannot edit it after submitting.";
  }
  if(page===EXAM_RESULT && examResult){
    if(id==="264:1543" && !examResult.correct) return null;
    if(id==="264:1548") slots=(examResult.correct ? "1" : "0")+" of 1 questions correct";
    if(id==="264:1569") slots=examResult.expired ? "Time expired. Your saved response was submitted." : "Your response was recorded for this session.";
  }
  if(id==="264:1454"&&!confirmed) slots=[];
  if(id==="264:1453") props={...props,"aria-pressed":confirmed};

  if(routeMap[id]||specialControls.has(id)){
    const native=tag==="button";
    props={...props,className:(props.className||"")+" portal-action", "aria-label":props["aria-label"]||contentText(slots)||name||"Open", onClick:e=>{e.preventDefault();e.stopPropagation();action(id);}};
    if(native) props.type="button";
    else {
      props.role="button"; props.tabIndex=0;
      props.onKeyDown=e=>{if(e.target===e.currentTarget&&(e.key==="Enter"||e.key===" ")){e.preventDefault();e.stopPropagation();action(id);}};
    }
  }
  return React.createElement(tag,props,...React.Children.toArray(slots));
}

function H(tag, props, ...slots) {
  const id=props?.["data-node-id"];
  return id ? React.createElement(DesignNode,{key:props.key,tag,props,slots}) : React.createElement(tag,props,...slots);
}

function DesktopRail({ page, navigate, onRequestLogout }) {
  const section = portalSections[page];
  const tab = (target, label, icon) => {
    const active = target === section;
    return <button type="button" className="desktop-rail-tab portal-action"
      aria-current={active ? "page" : undefined} onClick={() => navigate(target)}>
      <span className="desktop-rail-icon">
        <img src={`/assets/paez-nav-${icon}${active ? "-active" : ""}.svg`} alt=""/>
      </span>
      {label}
    </button>;
  };
  return <nav className="desktop-rail" aria-label="Portal navigation">
    <button type="button" className="desktop-rail-home portal-action" aria-label="Portal home"
      onClick={() => navigate(HOME)}>
      <img src="/assets/paez-rail-mark.png" alt=""/>
    </button>
    <div className="desktop-rail-primary">
      {tab(HOME, "Home", "home")}
      {tab(CLASSES, "Classes", "classes")}
      {tab(TASKS, "Tasks", "tasks")}
    </div>
    <div className="desktop-rail-account">
      <button type="button" className="desktop-rail-logout portal-action" aria-label="Sign out"
        aria-haspopup="dialog" onClick={onRequestLogout}>
        <img src="/assets/paez-nav-logout.svg" alt=""/>
      </button>
      {tab(PROFILE, "Profile", "profile")}
    </div>
  </nav>;
}

function DesktopBrand({role}) {
  return <aside className="desktop-brand">
    <img className="desktop-brand-art" src="/assets/paez-brand.svg" alt=""/>
    <div className="desktop-brand-identity">
      <strong>PAEZ</strong>
      <span>{role} Portal</span>
    </div>
  </aside>;
}

function ClearNotifications({onCancel,onConfirm}) {
  return <div className="notification-clear-dialog">
    <h2 className="dialog-title" id="clear-notifications-title">Clear all notifications?</h2>
    <p className="dialog-description">This clears the notification list in this preview.</p>
    <div className="dialog-actions">
      <button type="button" onClick={onCancel}>Cancel</button>
      <button type="button" onClick={onConfirm}>Clear all</button>
    </div>
  </div>;
}

function SignOutDialog({open,onCancel,onConfirm}) {
  const dialog = React.useRef(null);
  React.useEffect(()=>{
    if (open && !dialog.current.open) dialog.current.showModal();
    if (!open && dialog.current.open) dialog.current.close();
  },[open]);

  return <dialog className="portal-dialog sign-out-dialog" ref={dialog} onCancel={onCancel}
    aria-labelledby="sign-out-title" aria-describedby="sign-out-description">
    <h2 id="sign-out-title">Sign out?</h2>
    <p id="sign-out-description">You’ll return to the sign-in screen.</p>
    <div className="sign-out-actions">
      <button type="button" autoFocus onClick={onCancel}>Cancel</button>
      <button type="button" onClick={onConfirm}>Sign out</button>
    </div>
  </dialog>;
}

async function staffPasswordDigest(password, salt) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(salt + password));
  return Array.from(new Uint8Array(digest),value=>value.toString(16).padStart(2,"0")).join("");
}

function StaffInviteSetup({invitations,onAccept,onBack}) {
  const [code,setCode] = React.useState("");
  const [invite,setInvite] = React.useState(null);
  const [error,setError] = React.useState("");
  if(invite) return <SignupForm className="staff-setup" invite={invite} onBack={onBack}
    onCreate={(fields,recovery)=>onAccept(code.trim().toUpperCase(),fields,recovery)}/>;
  return <section className="staff-setup">
    <p className="staff-setup-label">STAFF ACCESS</p>
    <h1>Accept a staff invite</h1>
    <p>Enter the code shared by your Superadmin.</p>
    <form onSubmit={event=>{
      event.preventDefault();
      const invitation=invitations[code.trim().toUpperCase()];
      if(invitation)setInvite(invitation);
      else setError("Enter a valid, unused staff invite code.");
    }}>
      <label>Invite code<input name="invite" value={code} onChange={event=>{setCode(event.target.value);setError("");}}
        autoCapitalize="characters" spellCheck={false} required/></label>
      {error && <p className="staff-invite-error" role="alert">{error}</p>}
      <button className="staff-invite-primary" type="submit">Continue</button>
      <button className="access-role-switch return-link" type="button" onClick={onBack}>Back to sign-in</button>
    </form>
  </section>;
}
function Shell() {
  const [page,setPage]=React.useState(START);
  const [role,setRole]=React.useState("Student");
  const [staffSession,setStaffSession]=React.useState(null);
  const [staffInvitations,setStaffInvitations]=React.useState({});
  const [staffAccounts,setStaffAccounts]=React.useState({});
  const [actor,setActor]=React.useState("");
  const [catalog,setCatalog]=React.useState(()=>adminClasses);
  const [assessments,setAssessments]=React.useState([
    {title:"Midterm Examination",grade:"60% submitted",state:"Active",subject:0},
    {title:"Functions and Graphs Worksheet",grade:"28/30 avg",state:"Completed",subject:0},
    {title:"Final Examination",grade:"–",state:"Draft",subject:0}
  ]);
  const [materials,setMaterials]=React.useState([
    {title:"Functions and Their Graphs.pdf",visible:true,subject:0},
    {title:"Trigonometric Identities Guide.pdf",visible:true,subject:0},
    {title:"Conic Sections Practice.pdf",visible:false,subject:0}
  ]);
  const [reports,setReports]=React.useState([]);
  const [logs,setLogs]=React.useState([]);
  const [accessCodes,setAccessCodes]=React.useState({});
  const [makeupWindows,setMakeupWindows]=React.useState({});
  const [backupSnapshots,setBackupSnapshots]=React.useState({});
  const [memberships,setMemberships]=React.useState({});
  const [results,setResults]=React.useState({});
  const [utility,setUtility]=React.useState(null);
  const [attempt,setAttempt]=React.useState(null);
  const [clock,setClock]=React.useState(Date.now);
  const utilityDialog=React.useRef(null);
  const [signupDetails,setSignupDetails]=React.useState(null);
  const [sync,setSync]=React.useState({pending:0,failed:0,lastSyncedAt:null});
  const [syncHistory,setSyncHistory]=React.useState([]);
  const [modal,setModal]=React.useState(null);
  const [confirmSignOut,setConfirmSignOut]=React.useState(false);
  const [prior,setPrior]=React.useState(HOME);
  const [notice,setNotice]=React.useState("");
  const [worksheets,setWorksheets]=React.useState({});
  const [unread,setUnread]=React.useState(3);
  const [cleared,setCleared]=React.useState(false);
  const [filter,setFilter]=React.useState("all");
  const [archived,setArchived]=React.useState(false);
  const [answer,setAnswer]=React.useState(null);
  const [flag,setFlag]=React.useState(false);
  const [confirmed,setConfirmed]=React.useState(false);
  const [examResult,setExamResult]=React.useState(null);
  const [deadline,setDeadline]=React.useState(null);
  const [seconds,setSeconds]=React.useState(1200);
  const dialog=React.useRef();
  const evidence=React.useRef(null);

  React.useEffect(()=>{
    document.title = "PAEZ Hub · " + (staffSession || (page===STAFF_SETUP ? "Staff" : page===START ? role : "Student")) + " Portal";
  },[staffSession,page,role]);
  React.useEffect(()=>{
    const timer=setInterval(()=>setClock(Date.now()),1000);
    return ()=>clearInterval(timer);
  },[]);
  React.useEffect(()=>{
    const sample={time:Date.now(),pending:sync.pending};
    setSyncHistory(history=>[...history.slice(-7),sample]);
  },[sync.pending,sync.lastSyncedAt]);
  React.useEffect(()=>{
    const expiring=catalog.map((entry,index)=>({entry,index,status:classLifecycle(entry,clock)}));
    const autoArchived=expiring.filter(({entry,status})=>status==="Archived" && !entry[5].archivedAt);
    const purging=expiring.filter(({entry,status})=>status==="Purged" && !entry[5].purged);
    const accounts=Object.entries(staffAccounts).filter(([,account])=>account.deletedAt && clock-account.deletedAt>=30*dayMs);
    if(autoArchived.length || purging.length) {
      const purgeSet=new Set(purging.map(({index})=>index));
      const archiveSet=new Set(autoArchived.map(({index})=>index));
      setCatalog(items=>items.map((entry,index)=>purgeSet.has(index) ? ["","","",entry[3],0,{purged:true}] :
        archiveSet.has(index) ? [...entry.slice(0,5),{...entry[5],archivedAt:clock}] : entry));
      if(purgeSet.size) {
        const removed=new Set(assessments.filter(item=>purgeSet.has(item.subject)).map(item=>item.id));
        setAssessments(items=>items.filter(item=>!purgeSet.has(item.subject)));
        setMaterials(items=>items.filter(item=>!purgeSet.has(item.subject)));
        setResults(items=>Object.fromEntries(Object.entries(items).map(([student,submissions])=>[student,Object.fromEntries(Object.entries(submissions).filter(([id])=>!removed.has(id)))])));
      }
      for(const {entry} of autoArchived)log("Auto-archived class",classTitle(entry),"System");
      if(purgeSet.size)log("Purged expired classes",String(purgeSet.size),"System");
    }
    if(accounts.length) {
      const emails=new Set(accounts.map(([email])=>email));
      const removeExpiredAccounts=items=>Object.fromEntries(Object.entries(items).filter(([email])=>!emails.has(email)));
      setStaffAccounts(removeExpiredAccounts);
      setMemberships(removeExpiredAccounts);
      setMakeupWindows(removeExpiredAccounts);
      setResults(removeExpiredAccounts);
      log("Purged expired accounts",String(emails.size),"System");
    }
  },[clock]);
  React.useEffect(()=>{
    const dialog=utilityDialog.current;
    if(utility && !dialog.open)dialog.showModal();
    if(!utility && dialog.open)dialog.close();
  },[utility]);

  React.useEffect(()=>{
    if(modal && dialog.current && !dialog.current.open) dialog.current.showModal();
    if(!modal && dialog.current?.open) dialog.current.close();
  },[modal]);
  React.useEffect(()=>{
    if(!notice)return;
    const id=setTimeout(()=>setNotice(""),3800);return()=>clearTimeout(id);
  },[notice]);
  React.useEffect(()=>{
    if(!deadline)return;
    const tick=()=>setSeconds(Math.max(0,Math.ceil((deadline-Date.now())/1000)));
    tick();const id=setInterval(tick,1000);return()=>clearInterval(id);
  },[deadline]);
  React.useEffect(()=>{
    if(deadline && seconds===0) submitExam(true);
  },[deadline,seconds]);

  function submitExam(expired=false) {
    setExamResult({correct:answer===answers[2],expired});
    setDeadline(null);
    if(!expired || page===EXAM || page===EXAM_REVIEW) navigate(EXAM_RESULT);
  }

  function navigate(target){
    if(target===EXAM_RESULT && !examResult && deadline===null)target=TASKS;
    if(examResult && (target===EXAM || target===EXAM_REVIEW))target=EXAM_RESULT;
    if(target===CLASSES&&archived)target="264:1948";
    if(target==="264:1612"&&page!==target)setPrior(page);
    setModal(null);
    if(target===page){window.scrollTo(0,0);return;}
    setPage(target);window.scrollTo(0,0);
  }

  function openStaffWorkspace() {
    setStaffSession(role);
    window.scrollTo(0,0);
  }

  async function signIn(username,password) {
    const email=username.trim().toLowerCase();
    if(!gmailPattern.test(email))return "Enter an address ending in @gmail.com.";
    const account = staffAccounts[email];
    if (account && (account.suspended || account.deletedAt || account.purged)) return "This account is unavailable.";
    if (!account || account.role!==role || await staffPasswordDigest(password, account.salt)!==account.passwordDigest) {
      return "The email or password doesn’t match an account for this portal.";
    }
    log("Signed in",account.name,account.role,account.name);
    setActor(email);
    if(role==="Student")return navigate(HOME);
    openStaffWorkspace();
  }
  function log(action,detail="",roleOverride,nameOverride) {
    const role=roleOverride || staffSession || "Student";
    setSync(previous=>({...previous,pending:previous.pending+1}));
    setLogs(items=>[{id:crypto.randomUUID(),time:Date.now(),name:nameOverride || (roleOverride==="System" ? "System" : staffAccounts[actor]?.name || role),role,action,detail,environment:"Local Edge (PAEZ-HUB-01)"},...items]);
  }
  function issueCode(data) {
    if(classLifecycle(catalog[data.subject])!=="Active")return null;
    const prefix=data.kind==="makeup" ? "MAKEUP-" : "";
    let code;
    for(let i=0;i<100;i++){
      const candidate=prefix+String(crypto.getRandomValues(new Uint32Array(1))[0]%10000).padStart(4,"0");
      if(!accessCodes[candidate]) {code=candidate;break;}
    }
    if(!code)return null;
    setAccessCodes(items=>({...items,[code]:data}));
    log(data.kind==="makeup" ? "Issued makeup token" : "Generated classroom PIN",classTitle(catalog[data.subject]));
    return code;
  }
  const studentKey=actor || "demo";
  const studentClasses=memberships[studentKey] || (actor ? [] : [0]);
  function joinWithCode(code) {
    const normalizedCode=code.trim().toUpperCase();
    const classIndex=catalog.findIndex(entry=>entry[3]===normalizedCode);
    const access=accessCodes[normalizedCode] || (classIndex>=0 ? {subject:classIndex,start:0,end:Infinity} : null);
    const now=Date.now();
    if(!access || access.used || now<access.start || now>=access.end || classLifecycle(catalog[access.subject])!=="Active")return false;
    if(!studentClasses.includes(access.subject)) {
      setMemberships(items=>({...items,[studentKey]:[...studentClasses,access.subject]}));
      setCatalog(items=>items.map((entry,index)=>index===access.subject ? [...entry.slice(0,4),entry[4]+1,entry[5]] : entry));
    }
    if(access.kind==="makeup") {
      setAccessCodes(items=>({...items,[code.toUpperCase()]:{...access,used:true}}));
      setMakeupWindows(items=>({...items,[studentKey]:{...items[studentKey],[access.subject]:access.end}}));
    }
    log("Redeemed classroom code",classTitle(catalog[access.subject]));
    return true;
  }

  function createStaffInvite(role,email) {
    if (staffSession!=="Superadmin" || !["Admin","Superadmin"].includes(role)) return null;
    if (!gmailPattern.test(email) || Object.hasOwn(staffAccounts,email)) return null;
    const code = "PAEZ-" + crypto.randomUUID().replaceAll("-","").slice(0,16).toUpperCase();
    setStaffInvitations(items=>({...items,[code]:{role,email}}));
    return code;
  }

  async function acceptStaffInvite(code,fields,recovery) {
    const invite = staffInvitations[code];
    if (!invite || Object.hasOwn(staffAccounts,invite.email)) return "This invite is no longer available.";
    const salt = crypto.randomUUID();
    const passwordDigest = await staffPasswordDigest(fields.password,salt);
    const name=profileName(fields);
    const recoveryHashes=await Promise.all(recovery.map(async ({question,answer})=>({question,digest:await staffPasswordDigest(normalizeRecovery(answer),salt)})));
    setStaffAccounts(accounts=>({...accounts,[invite.email]:{role:invite.role,name,profile:accountProfile(fields),salt,passwordDigest,recovery:recoveryHashes}}));
    setStaffInvitations(items=>Object.fromEntries(Object.entries(items).filter(([,item])=>item.email!==invite.email)));
    log("Created staff account",name,invite.role,name);
    setRole(invite.role);
    navigate(START);
    setNotice("Staff account created. Sign in with your email and password.");
  }

  function action(id){
    if(id==="264:872"){requestSignOut();return;}
    if(id==="264:78"){setModal("account-recovery");return;}
    if(id==="264:1667"){setNotice("The class inbox is unavailable in this preview.");return;}
    if(modules.has(id)){setNotice("This study module file has yet to be added.");return;}
    if(id==="264:432"||id==="264:1982"){
      const code=document.querySelector('[aria-label="Class code"]')?.value.trim();
      if(!code){setNotice("Enter a class code first.");return;}
      if(actor || code.toUpperCase()!=="PRECAL-101") {
        if(!joinWithCode(code)){setNotice("Enter a valid, active classroom code.");return;}
        setNotice("Joined "+classTitle(catalog[accessCodes[code.toUpperCase()].subject])+".");
        if(page!==CLASSES){setArchived(false);setPage(CLASSES);window.scrollTo(0,0);}
        return;
      }
    }
    if(id==="264:1642"||id==="264:1644"){setFilter(id==="264:1642"?"all":"unread");return;}
    if(id==="264:1648"){setUnread(0);return;}
    if(id==="264:1649"){setModal("clear");return;}
    if(id==="264:638"){evidence.current.click();return;}
    if(answers.includes(id)){setAnswer(id);setConfirmed(false);return;}
    if(id==="264:1213"){setFlag(!flag);return;}
    if(id==="264:1453"){setConfirmed(!confirmed);return;}
    if(id==="264:1461"&&!confirmed){setNotice("Confirm that you reviewed your answers before submitting.");return;}
    if(id==="264:1461"){submitExam(Date.now()>=deadline);return;}
    if(id==="264:1006"){
      if(!studentClasses.includes(0) || classLifecycle(catalog[0])!=="Active"){setNotice("Join the class to access this examination.");return;}
      if(examResult){navigate(EXAM_RESULT);return;}
      if(document.querySelector('[aria-label="Exam code"]')?.value.trim().toUpperCase()!=="MIDTERM-DIT34"){
        setNotice("Enter the demo examination code shown above.");return;
      }
      if(!deadline){setSeconds(1200);setDeadline(Date.now()+20*60*1000);}
      navigate(EXAM);return;
    }
    if(id==="264:1932"){setArchived(true);navigate("264:1948");return;}
    if(id==="264:1998"){setArchived(false);setPage(CLASSES);setModal(null);window.scrollTo(0,0);return;}
    const [type,nav,target]=routeMap[id]||[];
    if(type==="CLOSE"){setModal(null);return;}
    if(type==="BACK"){navigate(prior);return;}
    if(nav==="SCROLL_TO"){const dest=document.querySelector('[data-node-id="'+target+'"]');dest?.scrollIntoView({block:"start"});return;}
    if(!target||!SCREENS[target])return;
    if(nav==="OVERLAY"||nav==="SWAP"){setModal(target);return;}
    navigate(target);
  }

  const Screen=SCREENS[page];
  const Overlay=SCREENS[modal];
  const isAccountAccess = [START, SIGNUP, ACCOUNT_CREATED, STAFF_SETUP].includes(page);
  const isWorkspace = Object.hasOwn(portalSections, page);
  const layout = isAccountAccess ? "portal-access" : isWorkspace ? "portal-workspace" : "";
  async function completeSignup(fields,recovery) {
    const email=fields.email.trim().toLowerCase();
    if(Object.hasOwn(staffAccounts,email))return "This email is already registered.";
    const salt=crypto.randomUUID();
    const passwordDigest=await staffPasswordDigest(fields.password,salt);
    const recoveryHashes=await Promise.all(recovery.map(async ({question,answer})=>({question,digest:await staffPasswordDigest(normalizeRecovery(answer),salt)})));
    const name=profileName(fields);
    setStaffAccounts(items=>({...items,[email]:{name,profile:accountProfile(fields),role:"Student",salt,passwordDigest,recovery:recoveryHashes}}));
    log("Created student account",name,"Student",name);
    setSignupDetails({name,username:email});
    navigate(ACCOUNT_CREATED);
  }
  function submitIssue(data) {
    const role=staffSession || "Student";
    const reporter=staffAccounts[actor];
    setReports(items=>[{...data,id:crypto.randomUUID(),number:items.length+1,reporter:reporter?.name || role,
      role,section:catalog[studentClasses[0]]?.[2],environment:"Local preview",time:Date.now(),status:"Open",notes:""},...items]);
    log("Submitted issue report",data.kind);
    setUtility(null);
    setNotice("Report sent to Superadmin.");
  }
  async function verifyActor(password) {
    const account=staffAccounts[actor];
    return Boolean(account && await staffPasswordDigest(password,account.salt)===account.passwordDigest);
  }
  function finishAssessment(result) {
    setSync(previous=>({...previous,pending:previous.pending+1}));
    setResults(items=>({...items,[studentKey]:{...items[studentKey],[attempt.id]:result}}));
    log("Submitted assessment",attempt.title);
    setAttempt(null);
    setUtility(null);
  }
  const signedInAccount=staffAccounts[actor];
  const studentAccount=signedInAccount?.role==="Student" ? {name:signedInAccount.name,birthdate:signedInAccount.profile?.birthdate,emailVerified:signedInAccount.emailVerified,email:actor} : null;
  const schoolwork=page===CLASSES ? <StudentSchoolwork catalog={catalog}
    memberships={studentAccount ? studentClasses : studentClasses.filter(index=>index!==0 ||
      assessments.some(item=>item.subject===index && item.state==="Published") ||
      materials.some(item=>item.subject===index && item.visible && item.files?.length))}
    assessments={assessments} materials={materials} makeup={makeupWindows[studentKey] || {}}
    results={results[studentKey] || {}} clock={clock} showEmpty={Boolean(studentAccount)} onStart={item=>{
      const now=Date.now();
      const closing=Math.max(scheduleTime(item.end),makeupWindows[studentKey]?.[item.subject] || 0);
      if(now>=scheduleTime(item.start) && now<closing && classLifecycle(catalog[item.subject])==="Active"){
        setAttempt({...item,closing});
        setUtility("assessment");
      }
    }}/> : null;
  const enrolledCount=studentClasses.filter(index=>["Active","Archived"].includes(classLifecycle(catalog[index],clock))).length;
  const context={page,action,openNotifications:()=>navigate("264:1612"),role,signIn,signupDetails,completeSignup,studentAccount,schoolwork,enrolledCount,openReport:()=>setUtility("issue"),verifyStudentEmail:()=>setUtility("verify-email"),
    openStaffWorkspace:()=>{setActor("");if(role==="Student")navigate(HOME);else openStaffWorkspace();},
    openStaffInvite:()=>navigate(STAFF_SETUP),openStaffAccess:()=>setModal("staff"),goHome:()=>navigate(HOME),seconds,answer,flag,confirmed,examResult,cleared,unread,filter,worksheets,setWorksheets};
  function requestSignOut() {
    setConfirmSignOut(true);
  }
  function syncPendingRecords() {
    const lastSyncedAt = new Date();
    const batch={submissions:Object.values(results).reduce((total,items)=>total+Object.values(items).filter(item=>!item.synced).length,0),
      auditLogs:logs.filter(item=>!item.synced).length,profiles:Object.values(staffAccounts).filter(item=>item.is_synced===0).length,failed:0};
    const recordsBytes=new Blob([JSON.stringify({accounts:staffAccounts,catalog,assessments,results,logs,reports})]).size;
    setSync(previous=>({...previous,pending:0,failed:0,lastSyncedAt,batch,storage:{recordsBytes}}));
    setLogs(items=>items.map(item=>({...item,synced:true})));
    setResults(items=>Object.fromEntries(Object.entries(items).map(([student,entries])=>[student,Object.fromEntries(Object.entries(entries).map(([id,item])=>[id,{...item,synced:true}]))])));
    setStaffAccounts(items=>Object.fromEntries(Object.entries(items).map(([email,item])=>[email,item.is_synced===0 ? {...item,is_synced:1} : item])));
  }
  function previewBackup(kind) {
    setBackupSnapshots(items=>({...items,[kind]:{time:Date.now(),count:Object.keys(staffAccounts).length+assessments.length+logs.length+reports.length+Object.values(results).reduce((total,items)=>total+Object.keys(items).length,0)}}));
    log("Requested preview backup",kind);
  }
  function signOut() {
    setConfirmSignOut(false);
    setStaffSession(null);
    setActor("");
    setUtility(null);
    setAttempt(null);
    setSignupDetails(null);
    setRole("Student");
    navigate(START);
  }
  const studentPortal = <State.Provider value={context}>
    <div className={`portal-shell ${layout}`}>
      {isWorkspace && <DesktopRail page={page} navigate={navigate} onRequestLogout={requestSignOut}/>}
      <main className={`portal-screen ${layout}`} data-screen={page} data-access-role={role.toLowerCase()}>
        {page===STAFF_SETUP ? <StaffInviteSetup invitations={staffInvitations} onAccept={acceptStaffInvite} onBack={()=>navigate(START)}/> :
          <Screen key={page===START ? role : page}/>}
        {isAccountAccess && <DesktopBrand role={page===START ? role : page===STAFF_SETUP ? "Staff" : "Student"}/>}
      </main>
    </div>
    <dialog className={`portal-dialog${modal==="staff" ? " staff-dialog" : ""}`} ref={dialog} onCancel={()=>setModal(null)}
      aria-label={modal==="staff" ? undefined : "Portal dialog"}
      aria-labelledby={modal==="staff" ? "staff-picker-title" : undefined}
      aria-describedby={modal==="staff" ? "staff-picker-description" : undefined}>
      {modal==="staff"&&<section className="staff-picker">
        <header className="staff-picker-header">
          <img src="/assets/paez-rail-mark.png" width="40" height="40" alt=""/>
          <div>
            <h2 id="staff-picker-title">Choose your portal</h2>
            <p id="staff-picker-description">Select your staff workspace.</p>
          </div>
        </header>
        {[
          ["Student","Classes, tasks, and exam results"],
          ["Admin","Academic operations and school records"],
          ["Superadmin","Hub infrastructure, security and recovery"],
        ].filter(([name])=>name!==role).map(([name,description])=><button key={name} type="button" className="staff-option" onClick={()=>{setRole(name);setModal(null);}}>
          <span><strong>{name}</strong><span>{description}</span></span>
          <span className="staff-option-arrow" aria-hidden="true">›</span>
        </button>)}
        <button type="button" className="staff-cancel" onClick={()=>setModal(null)}>Cancel</button>
      </section>}
      {Overlay&&<div className="portal-overlay"><Overlay key={modal}/></div>}
      {modal==="account-recovery" && <AccountRecovery accounts={staffAccounts} role={role} onCancel={()=>setModal(null)} onReset={async(email,password)=>{
        const digest=await staffPasswordDigest(password,staffAccounts[email].salt);
        setStaffAccounts(items=>({...items,[email]:{...items[email],passwordDigest:digest}}));
        setModal(null);
        setNotice("Password reset. Sign in with your new password.");
      }}/>}
      {modal==="clear"&&<ClearNotifications onCancel={()=>setModal(null)} onConfirm={()=>{setCleared(true);setUnread(0);setModal(null);}}/>}
      <input type="file" className="visually-hidden" ref={evidence} tabIndex={-1} accept=".pdf,.jpg,.jpeg,.png" onChange={e=>{const file=e.target.files[0];if(file)setNotice("Attachment selected: "+file.name);}}/>
    </dialog>
  </State.Provider>;

  return <>
    {staffSession==="Admin" ? <AdminPortal sync={sync} onSyncPending={syncPendingRecords} onRequestLogout={requestSignOut}
      catalog={catalog} setCatalog={setCatalog} assessments={assessments} setAssessments={setAssessments}
      materials={materials} setMaterials={setMaterials} results={results} accounts={staffAccounts} facultyName={staffAccounts[actor]?.name || "Demo faculty"}
      issue={()=>setUtility("issue")} log={log} issueCode={issueCode}
      account={staffAccounts[actor]} email={actor} verifyActor={verifyActor} updateAccount={(changes,action)=>{
        setStaffAccounts(items=>({...items,[actor]:{...items[actor],...changes,is_synced:0}}));
        setSync(previous=>({...previous,pending:previous.pending+(staffAccounts[actor].is_synced===0 ? 0 : 1)}));
        log(action);
      }}/> :
      staffSession==="Superadmin" ? <SuperadminPortal sync={sync} syncHistory={syncHistory} onSyncPending={syncPendingRecords}
        onCreateInvite={createStaffInvite} onRequestLogout={requestSignOut}
        governance={{catalog,setCatalog,memberships,accounts:staffAccounts,setAccounts:setStaffAccounts,reports,setReports,logs,log,clock,actor,verifyActor,materials,backupSnapshots,previewBackup}}/> : studentPortal}
    <dialog className={`admin-dialog spec-utility${utility==="issue" ? " report-dialog" : ""}`} ref={utilityDialog}
      aria-labelledby={utility==="issue" ? "issue-title" : undefined}
      aria-label={utility==="assessment" ? "Assessment attempt" : utility==="verify-email" ? "Verify your email" : undefined} onCancel={event=>{
      if(attempt)event.preventDefault();
      else setUtility(null);
    }}>
      {utility==="verify-email" && <section className="spec-form">
        <h2>Verify your email</h2>
        <PreviewEmailCode email={actor} onVerified={()=>{
          setStaffAccounts(items=>({...items,[actor]:{...items[actor],emailVerified:true}}));
          log("Verified email",actor);
          setUtility(null);
          setNotice("Email verified.");
        }}/>
        <AdminButton onClick={()=>setUtility(null)}>Close</AdminButton>
      </section>}
      {utility==="issue" && <IssueForm onClose={()=>setUtility(null)} onSubmit={submitIssue}/>}
      {utility==="assessment" && attempt && <AssessmentAttempt key={attempt.id} assessment={attempt} onComplete={finishAssessment}/>}
    </dialog>
    {notice&&<div className="portal-status" role="status">{notice}</div>}
    <SignOutDialog open={confirmSignOut} onCancel={()=>setConfirmSignOut(false)} onConfirm={signOut}/>
  </>;
}

ReactDOM.createRoot(document.getElementById("root")).render(<Shell/>);
