const State = React.createContext(null);
const demoStudent = {name:"Demo Student",initials:"DS",email:"student@example.invalid"};
const START = "264:16";
const SIGNUP = "264:90";
const HOME = "264:257";
const CLASSES = "264:398";
const CLASS_DETAIL = "264:483";
const ARCHIVED_CLASSES = "264:1948";
const TASKS = "264:644";
const PROFILE = "264:764";
const ACCOUNT_CREATED = "264:1262";
const STAFF_SETUP = "staff-setup";
const retiredScreens = new Set([
  "264:1036","264:1918","264:1929","264:1936","264:1943","264:2028","264:2077",
  "264:916","264:1139","264:1316","264:1490","264:1766","264:1806","264:1863","264:1904",
]);
const portalSections = {
  [HOME]: HOME, [CLASSES]: CLASSES, [CLASS_DETAIL]: CLASSES, [ARCHIVED_CLASSES]: CLASSES,
  [TASKS]: TASKS, [PROFILE]: PROFILE, "264:1612": null,
};
const demoPin = "6034";
const demoExamId = "demo-midterm";
const routeMap = Object.fromEntries(PROTOTYPE.flatMap(([, controls]) =>
  controls.flatMap(([id, , reactions]) => reactions.filter(([trigger]) => trigger === "ON_CLICK").map(([, actions]) => [id, actions[0]]))
));
const specialControls = new Set(["264:638","264:872"]);
const linkedRows = new Set(["264:559","264:813","264:847","264:859"]);
const actionNames = /^(button|action button|open class button|return navigation|back(?: to .+)?|choose file|done|cancel|close confirmation|view request status|archive class|open class|(?:un)?mute class notifications|save security questions|update password|submit exemption request|verify and continue|reset password)$/i;
const textActionNames = /^(return navigation|back(?: to .+)?|cancel|close confirmation|view request status)$/i;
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
      <button type="button" className="portal-text-action" onClick={() => update(null)}>Remove file</button>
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
  const {page,action,unread}=state;
  const id=props["data-node-id"];
  const name=props["data-name"];
  if(Object.hasOwn(portalSections,page) && (name==="Header" || name==="Portal header")){
    const title=page===HOME ? "Welcome, "+(state.studentAccount?.name || "Student") :
      portalSections[page]===CLASSES ? "Classes" : portalSections[page]===TASKS ? "Assessments" :
      portalSections[page]===PROFILE ? "Profile" : "Notifications";
    return <WorkspaceHeader nodeProps={props} portal="Student Portal" title={title} unread={unread}
      current={page==="264:1612"} onOpen={state.openNotifications} onHome={state.goHome}/>;
  }
  if(name==="Notification Button" || name==="Notifications button")return <div className="admin-header-actions student-notification-trigger"><NotificationBell unread={unread} current={page==="264:1612"} onOpen={state.openNotifications}/></div>;
  if(id==="264:1633")return <NotificationFeed items={state.notifications.items} topic="from your classes"
    filter={state.filter} onFilter={state.setFilter} onReadAll={state.notifications.markAllRead}
    onClear={()=>state.showOverlay("clear")} onOpen={item=>{state.notifications.markRead(item.id);item.open();}}/>;
  if(id==="264:280")return React.createElement(tag,props,state.homeHero);
  if(id==="264:305")return React.createElement(tag,props,state.currentClassCard);
  if(id==="264:328")return React.createElement(tag,props,state.homeModules);
  if(id==="264:357")return React.createElement(tag,props,state.latestResult);
  if(id==="264:440" || id==="264:1990")return React.createElement(tag,props,state.classList);
  if(id==="264:438")slots=state.enrolledCount+" ENROLLED";
  if(id==="264:439" || id==="264:1989"){
    const archived=id==="264:1989";
    return <div className="student-subject-heading"><h2 className={props.className}>{archived ? "Archived Classes" : "My Subjects"}</h2>
      <button type="button" className="portal-text-action" onClick={()=>state.navigate(archived ? CLASSES : ARCHIVED_CLASSES)}>
        {archived ? "My Subjects" : "Archived classes"}
      </button></div>;
  }
  if(id==="264:1988")slots=state.archivedCount+" ARCHIVED";
  if(id==="264:506")return React.createElement(tag,props,state.classHero);
  if(id==="264:519")return React.createElement(tag,props,state.classWork);
  if(id==="264:795")return React.createElement(tag,props,state.profileDetails);
  if(id==="264:846")return React.createElement(tag,props,accountSettings.filter(([label])=>label!=="Email Verification").map(([label,description])=>
    <PortalSetting key={label} label={label} description={description} onClick={()=>state.openAccountSettings(label)} dialog/>));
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
  if(name==="Reason input" || /textarea/i.test(name||"")) return <textarea aria-label="Reason" placeholder={contentText(slots)} className="portal-reason"
    onChange={event=>event.currentTarget.setCustomValidity("")}/>;

  if(routeMap[id]||specialControls.has(id)){
    const native=tag==="button";
    const standalone=(native || tag==="a") && !linkedRows.has(id) && actionNames.test(name || "");
    const buttonStyle=standalone ? (textActionNames.test(name) ? " portal-text-action" : " portal-cta") : "";
    props={...props,className:(props.className||"")+" portal-action"+buttonStyle, "aria-label":props["aria-label"]||contentText(slots)||name||"Open", onClick:e=>{e.preventDefault();e.stopPropagation();action(id);}};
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
      <button type="button" className="portal-text-action" onClick={onCancel}>Cancel</button>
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

  return <dialog className="admin-dialog sign-out-dialog" ref={dialog} onCancel={onCancel}
    aria-labelledby="sign-out-title" aria-describedby="sign-out-description">
    <section className="spec-form">
      <h2 id="sign-out-title">Sign out?</h2>
      <p id="sign-out-description">You’ll return to the sign-in screen.</p>
      <div className="admin-buttons">
        <AdminButton tone="plain" autoFocus onClick={onCancel}>Cancel</AdminButton>
        <AdminButton tone="primary" onClick={onConfirm}>Sign out</AdminButton>
      </div>
    </section>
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
function useWorkspaceState(demo,initial,initialDemo=initial) {
  const [regular,setRegular]=React.useState(initial);
  const [sample,setSample]=React.useState(initialDemo);
  return demo ? [sample,setSample] : [regular,setRegular];
}
function Shell() {
  const [page,setPage]=React.useState(START);
  const [role,setRole]=React.useState("Student");
  const [demo,setDemo]=React.useState(false);
  const [demoWindow]=React.useState(()=>({start:Date.now()-60000,end:Date.now()+7*dayMs}));
  const [staffSession,setStaffSession]=React.useState(null);
  const [staffInvitations,setStaffInvitations]=React.useState({});
  const [registeredAccounts,setRegisteredAccounts]=React.useState(()=>typeof previewAccounts==="undefined" ? {} : previewAccounts);
  const [demoAccounts,setDemoAccounts]=React.useState({});
  const [staffAccounts,setStaffAccounts]=demo ? [demoAccounts,setDemoAccounts] : [registeredAccounts,setRegisteredAccounts];
  const [actor,setActor]=React.useState("");
  const [catalog,setCatalog]=useWorkspaceState(demo,[],demoClasses);
  const [assessments,setAssessments]=useWorkspaceState(demo,[],()=>[{
    id:demoExamId,title:"Midterm Examination",type:"Midterm Exam",state:"Published",subject:0,
    start:manilaDateTime(demoWindow.start),end:manilaDateTime(demoWindow.end),asynchronous:true,minutes:20,
    instructions:"Select one answer, then review and submit your response.",
    questions:[{id:"demo-osi",kind:"single",prompt:"Which OSI layer is responsible for routing packets between different networks?",
      choices:["Physical layer","Data Link layer","Network layer","Transport layer"],answer:"C",points:1}]
  }]);
  const [materials,setMaterials]=useWorkspaceState(demo,[],()=>[
    ["Network Fundamentals",true],
    ["OSI Model Quick Guide",true],
    ["Conic Sections Practice",false]
  ].map(([title,visible])=>{
    const file=demoHandout(title);
    return {title:file.name,visible,subject:0,files:[file],file,postedAt:Date.now()};
  }));
  const [reports,setReports]=useWorkspaceState(demo,[]);
  const [logs,setLogs]=useWorkspaceState(demo,[]);
  const [accessCodes,setAccessCodes]=useWorkspaceState(demo,{},()=>({
    [demoPin]:{subject:0,kind:"pin",...demoWindow}
  }));
  const [makeupWindows,setMakeupWindows]=useWorkspaceState(demo,{});
  const [backupSnapshots,setBackupSnapshots]=useWorkspaceState(demo,{});
  const [memberships,setMemberships]=useWorkspaceState(demo,{});
  const [results,setResults]=useWorkspaceState(demo,{},()=>Object.fromEntries(demoClassStudents
    .filter(student=>student.status==="Submitted").map(student=>[student.number,{
      [demoExamId]:{score:1,total:1,correctCount:1,submittedAt:Date.now()}
    }])));
  const [inProgress,setInProgress]=useWorkspaceState(demo,{},()=>({
    [demoExamId]:demoClassStudents.filter(student=>student.status==="In progress").map(student=>student.number)
  }));
  const [activeStudentClass,setActiveStudentClass]=React.useState(null);
  const [utility,setUtility]=React.useState(null);
  const [attempt,setAttempt]=React.useState(null);
  const [assessmentAccess,setAssessmentAccess]=React.useState(null);
  const [studentMaterial,setStudentMaterial]=React.useState(null);
  const [clock,setClock]=React.useState(Date.now);
  const utilityDialog=React.useRef(null);
  const [signupDetails,setSignupDetails]=React.useState(null);
  const [exemptionRequest,setExemptionRequest]=React.useState(null);
  const [sync,setSync]=useWorkspaceState(demo,{pending:0,failed:0,lastSyncedAt:null});
  const [syncHistory,setSyncHistory]=useWorkspaceState(demo,[]);
  const [modal,setModal]=React.useState(null);
  const [confirmSignOut,setConfirmSignOut]=React.useState(false);
  const [prior,setPrior]=React.useState(HOME);
  const [notice,setNotice]=React.useState("");
  const [worksheets,setWorksheets]=React.useState({});
  const [filter,setFilter]=React.useState("All");
  const [studentArchived,setStudentArchived]=useWorkspaceState(demo,{});
  const [studentMuted,setStudentMuted]=useWorkspaceState(demo,{});
  const [classToArchive,setClassToArchive]=React.useState(null);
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
  },[demo,sync.pending,sync.lastSyncedAt]);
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
  },[clock,demo]);
  React.useEffect(()=>{
    const dialog=utilityDialog.current;
    const useDialog=utility && utility!=="assessment" && utility!=="assessment-access";
    if(useDialog && !dialog.open)dialog.showModal();
    if(!useDialog && dialog.open)dialog.close();
  },[utility]);

  React.useEffect(()=>{
    if(modal && dialog.current && !dialog.current.open) dialog.current.showModal();
    if(!modal && dialog.current?.open) dialog.current.close();
  },[modal]);
  React.useEffect(()=>{
    if(!notice)return;
    const id=setTimeout(()=>setNotice(""),3800);return()=>clearTimeout(id);
  },[notice]);
  function navigate(target){
    if(retiredScreens.has(target))return;
    if(target==="264:1612" && page!==target)setPrior(page);
    setModal(null);
    if(target!==page)setPage(target);
    window.scrollTo(0,0);
  }

  function openStaffWorkspace() {
    setStaffSession(role);
    window.scrollTo(0,0);
  }

  async function signIn(username,password) {
    const email=username.trim().toLowerCase();
    const account = staffAccounts[email];
    if(!acceptsAccountEmail(role,email,account))return emailDomainMessage(role);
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
    const environment=demo ? demoHub.name+" (demo)" : "Local preview";
    setLogs(items=>[{id:crypto.randomUUID(),time:Date.now(),name:nameOverride || (roleOverride==="System" ? "System" : staffAccounts[actor]?.name || role),role,action,detail,environment},...items]);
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
  const studentClasses=memberships[studentKey] || (demo ? [0] : []);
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
      setAccessCodes(items=>({...items,[normalizedCode]:{...access,used:true}}));
      setMakeupWindows(items=>({...items,[studentKey]:{...items[studentKey],[access.subject]:access.end}}));
    }
    log("Redeemed classroom code",classTitle(catalog[access.subject]));
    return access;
  }

  function createStaffInvite(role,email) {
    if (staffSession!=="Superadmin" || !["Admin","Superadmin"].includes(role)) return null;
    if (!acceptsEmail(role,email) || Object.hasOwn(registeredAccounts,email)) return null;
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
    setStaffAccounts(accounts=>({...accounts,[invite.email]:{role:invite.role,name,profile:accountProfile(fields),user_uuid:crypto.randomUUID(),salt,passwordDigest,recovery:recoveryHashes}}));
    setStaffInvitations(items=>Object.fromEntries(Object.entries(items).filter(([,item])=>item.email!==invite.email)));
    log("Created staff account",name,invite.role,name);
    setRole(invite.role);
    navigate(START);
    setNotice("Staff account created. Sign in with your email and password.");
  }

  function action(id){
    if(id==="264:872"){requestSignOut();return;}
    if(id==="264:78"){setModal("account-recovery");return;}
    if(id==="264:813"){setUtility("Email Verification");return;}
    if(id==="264:432" || id==="264:1982"){
      const code=document.querySelector('[aria-label="Class code"]')?.value.trim();
      if(!code){setNotice("Enter a class code first.");return;}
      const access=joinWithCode(code);
      if(!access){setNotice("Enter a valid class code or active session PIN.");return;}
      setNotice("Joined "+classTitle(catalog[access.subject])+".");
      viewClass(access.subject);
      return;
    }
    if(id==="264:638"){evidence.current.click();return;}
    if(id==="264:641") {
      const input=dialog.current.querySelector('textarea[aria-label="Reason"]');
      const reason=input.value.trim();
      if(!reason){
        input.setCustomValidity("Enter a reason for your exemption request.");
        input.reportValidity();
        return;
      }
      setExemptionRequest({reason,attachment:evidence.current.files[0]});
      evidence.current.value="";
    }
    const [type,nav,target]=routeMap[id]||[];
    if(type==="CLOSE"){setModal(null);return;}
    if(type==="BACK"){navigate(prior);return;}
    if(nav==="SCROLL_TO"){const dest=document.querySelector('[data-node-id="'+target+'"]');dest?.scrollIntoView({block:"start"});return;}
    if(!target||!SCREENS[target]||retiredScreens.has(target))return;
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
    setStaffAccounts(items=>({...items,[email]:{name,profile:accountProfile(fields),role:"Student",user_uuid:crypto.randomUUID(),salt,passwordDigest,recovery:recoveryHashes}}));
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
    setResults(items=>({...items,[studentKey]:{...items[studentKey],[attempt.id]:{...result,submittedAt:Date.now()}}}));
    clearAttempt();
    log("Submitted assessment",attempt.title);
    setUtility("assessment-access");
    window.scrollTo(0,0);
  }
  function clearAttempt() {
    if(attempt)setInProgress(items=>({...items,[attempt.id]:(items[attempt.id] || []).filter(key=>key!==studentKey)}));
    setAttempt(null);
  }
  function openAssessment(item) {
    setAssessmentAccess(item);
    setUtility("assessment-access");
    window.scrollTo(0,0);
  }
  function startAssessment(item,pin) {
    const now=Date.now();
    const access=accessCodes[pin];
    const makeupEnd=makeupWindows[studentKey]?.[item.subject] || 0;
    const closing=assessmentClosing(item,makeupEnd);
    const validPin=/^\d{4}$/.test(pin) && access?.kind==="pin" && access.subject===item.subject && now>=access.start && now<access.end;
    if(item.state!=="Published" || (now>=makeupEnd && !validPin) || now<scheduleTime(item.start) || now>=closing || !studentClasses.includes(item.subject) ||
      classLifecycle(catalog[item.subject])!=="Active" || results[studentKey]?.[item.id])return false;
    setAttempt({...item,closing});
    setInProgress(items=>({...items,[item.id]:[...new Set([...(items[item.id] || []),studentKey])]}));
    setUtility("assessment");
    window.scrollTo(0,0);
    return true;
  }
  function updateAccount(changes,action) {
    setStaffAccounts(items=>({...items,[actor]:{...items[actor],...changes,is_synced:0}}));
    log(action);
  }
  const signedInAccount=staffAccounts[actor];
  const studentAccount=signedInAccount?.role==="Student" ? {...signedInAccount,email:actor} : demo ? demoStudent : null;
  const archivedForStudent=studentArchived[studentKey] || [];
  const mutedForStudent=studentMuted[studentKey] || [];
  const enrolledClasses=studentClasses.filter(index=>["Active","Archived"].includes(classLifecycle(catalog[index],clock)));
  const activeClasses=enrolledClasses.filter(index=>classLifecycle(catalog[index],clock)==="Active" && !archivedForStudent.includes(index));
  const archivedClasses=enrolledClasses.filter(index=>!activeClasses.includes(index));
  const selectedClass=enrolledClasses.includes(activeStudentClass) ? catalog[activeStudentClass] : null;
  const submissions=results[studentKey] || {};
  const makeup=makeupWindows[studentKey] || {};
  const classAssessments=assessments.filter(item=>item.state==="Published" && enrolledClasses.includes(item.subject));
  const visibleMaterials=materials.filter(item=>item.visible && item.files?.length && enrolledClasses.includes(item.subject));
  const availableExam=classAssessments.filter(item=>activeClasses.includes(item.subject) && isExam(item) && !submissions[item.id] &&
    clock>=scheduleTime(item.start) && clock<assessmentClosing(item,makeup[item.subject])).sort((a,b)=>assessmentClosing(a,makeup[a.subject])-assessmentClosing(b,makeup[b.subject]))[0];
  const currentClass=activeClasses.find(index=>Object.values(accessCodes).some(code=>code.kind==="pin" && code.subject===index && clock>=code.start && clock<code.end)) ??
    availableExam?.subject ?? activeClasses[0];
  const latestAssessment=classAssessments.filter(item=>submissions[item.id])
    .sort((a,b)=>submissions[b.id].submittedAt-submissions[a.id].submittedAt)[0];
  const workProps={catalog,assessments:classAssessments,materials:visibleMaterials,results:submissions,makeup,clock,
    onOpen:openAssessment,onMaterial:openStudentMaterial,attempt};
  function viewClass(index) {
    setActiveStudentClass(index);
    navigate(CLASS_DETAIL);
  }
  function openStudentMaterial(item) {
    setStudentMaterial(item);
    setUtility("study-material");
  }
  function toggleStudentClass(setPreferences,index,selected) {
    setPreferences(items=>({...items,[studentKey]:selected ? (items[studentKey] || []).filter(item=>item!==index) : [...(items[studentKey] || []),index]}));
  }
  const classRows=(indices,empty)=>indices.length ? <div className="student-class-list">{indices.map(index=>{
    const entry=catalog[index];
    const isArchived=archivedForStudent.includes(index);
    const isMuted=mutedForStudent.includes(index);
    const canRestore=isArchived && classLifecycle(entry,clock)==="Active";
    const muteAction=isMuted ? "Unmute class notifications" : "Mute class notifications";
    const archiveAction=canRestore ? "Restore to My Subjects" : "Archive class";
    return <div className="student-class-entry" key={entry[3]}>
      <div className="screen-264-398-subject-row">
        <StudentClassIdentity entry={entry}/>
        <SuperadminActions className="student-class-actions" label={"Options for "+entry[1]}
          actions={["Open class",muteAction,...(canRestore || activeClasses.includes(index) ? [archiveAction] : [])]}
          onSelect={label=>{
            if(label==="Open class")viewClass(index);
            else if(label===muteAction)toggleStudentClass(setStudentMuted,index,isMuted);
            else if(canRestore)toggleStudentClass(setStudentArchived,index,true);
            else {setClassToArchive(index);setModal("archive-class");}
          }}/>
      </div>
      <AdminButton tone="primary" onClick={()=>viewClass(index)}>Open class ›</AdminButton>
    </div>;
  })}</div> : <EmptyState kind={empty}/>;
  const currentEntry=catalog[currentClass];
  const homeHero=<StudentHero
    label={currentEntry ? [currentEntry[2],currentEntry[5].grade].filter(Boolean).join(" · ") : "My learning"}
    title={availableExam?.title || "Your classroom dashboard"}
    description={availableExam ? classTitle(catalog[availableExam.subject]) : currentEntry ? "Find your class materials and available assessments." : "Join a class to see its study materials and assessments."}
    action={availableExam ? ()=>openAssessment(availableExam) : ()=>navigate(currentEntry ? TASKS : CLASSES)}
    actionLabel={availableExam ? "Continue to exam" : currentEntry ? "View assessments" : "Join a class"}/>;
  const currentClassCard=currentEntry ? <button type="button" className="screen-264-257-classcard student-current-class"
    onClick={()=>viewClass(currentClass)}><StudentClassIdentity entry={currentEntry}/><span>Open class ›</span></button> : <EmptyState kind="current"/>;
  const homeModules=<StudentMaterials catalog={catalog} materials={visibleMaterials.filter(item=>activeClasses.includes(item.subject))}
    onOpen={openStudentMaterial}/>;
  const latestResult=latestAssessment ? <button type="button" className="student-result-row" onClick={()=>openAssessment(latestAssessment)}>
    <span><strong>{latestAssessment.title}</strong><small>{classTitle(catalog[latestAssessment.subject])}</small></span>
    <span><strong>{submissions[latestAssessment.id].score} / {submissions[latestAssessment.id].total}</strong><small>View score ›</small></span>
  </button> : <EmptyState kind="results"/>;
  const classWork=selectedClass ? <StudentSchoolwork {...workProps} classes={[activeStudentClass]}/> : null;
  const classHero=selectedClass ? <StudentHero label={archivedClasses.includes(activeStudentClass) ? "Archived class" : "Class overview"}
    title={selectedClass[1]} description={[selectedClass[5].description,[selectedClass[2],selectedClass[5].faculty].filter(Boolean).join(" · ")].filter(Boolean).join(" — ")}
    action={()=>navigate(archivedClasses.includes(activeStudentClass) ? ARCHIVED_CLASSES : CLASSES)} actionLabel="All subjects"/> :
    <StudentHero label="Classes" title="Class unavailable" action={()=>navigate(CLASSES)} actionLabel="All subjects"/>;
  const taskBoard=<StudentSchoolwork {...workProps} classes={enrolledClasses} reading={false}/>;
  const profileDetails=<PortalDetails rows={[
    ...(studentAccount?.profile ? [["First name",studentAccount.profile.first],["Middle initial",studentAccount.profile.middle],
      ["Last name",studentAccount.profile.last],["Suffix",studentAccount.profile.suffix],["Gender",studentAccount.profile.sex],
      ["Date of birth",studentAccount.profile.birthdate]] : []),
    ["Email address",studentAccount?.email],["Account role","Student"],
    ["Account status",demo ? "Demo workspace" : signedInAccount ? "Active" : null],["System UUID",signedInAccount?.user_uuid]
  ].filter(([,value])=>value)}/>;
  const updates=[
    ...visibleMaterials.filter(item=>!mutedForStudent.includes(item.subject)).map(item=>({
      id:JSON.stringify(["material",item.subject,item.title,item.postedAt]),category:"Study modules",title:item.title,
      detail:classTitle(catalog[item.subject]),label:"Open module",when:item.postedAt,open:()=>openStudentMaterial(item)
    })),
    ...classAssessments.filter(item=>!mutedForStudent.includes(item.subject)).flatMap(item=>{
      const result=submissions[item.id];
      const when=result?.submittedAt ?? scheduleTime(item.start);
      if(!Number.isFinite(when) || when>clock)return [];
      return [{id:JSON.stringify([result ? "result" : "assessment",item.id]),category:result ? "Results" : "Assessments",
        title:item.title,detail:result ? result.score+" / "+result.total+" points" : classTitle(catalog[item.subject]),
        label:result ? "View score" : "View assessment",when,open:()=>openAssessment(item)}];
    })
  ].sort((a,b)=>(b.when || 0)-(a.when || 0)).map(item=>({
    ...item,group:item.when ? postedDate(item.when) : "Updates",time:item.when ? timestamp(item.when)+" PHT" : ""
  }));
  const notifications=useNotificationFeed(updates,demo ? "demo" : actor);
  const context={page,action,openNotifications:()=>navigate(page==="264:1612" ? prior : "264:1612"),
    role,signIn,signupDetails,exemptionRequest,completeSignup,studentAccount,demo,filter,setFilter,notifications,
    validateEmail:address=>acceptsAccountEmail(role,address,staffAccounts[address.toLowerCase()]),
    classList:page===ARCHIVED_CLASSES ? classRows(archivedClasses,"archived") : classRows(activeClasses,"enrolled"),
    archivedCount:archivedClasses.length,enrolledCount:activeClasses.length,homeHero,currentClassCard,homeModules,taskBoard,profileDetails,latestResult,classHero,classWork,
    navigate,showOverlay:setModal,openAccountSettings:kind=>setUtility(kind),openReport:()=>setUtility("issue"),
    openStaffWorkspace:()=>{setDemo(true);setActor("");if(role==="Student")navigate(HOME);else openStaffWorkspace();},
    openStaffInvite:()=>navigate(STAFF_SETUP),openStaffAccess:()=>setModal("staff"),goHome:()=>navigate(HOME),
    unread:notifications.unread,worksheets,setWorksheets};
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
    clearAttempt();
    setAssessmentAccess(null);
    setActiveStudentClass(null);
    setDemo(false);
    setStudentMaterial(null);
    setClassToArchive(null);
    setFilter("All");
    setSignupDetails(null);
    setExemptionRequest(null);
    if(evidence.current)evidence.current.value="";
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
      {modal==="clear"&&<ClearNotifications onCancel={()=>setModal(null)} onConfirm={()=>{notifications.clear();setModal(null);}}/>}
      {modal==="archive-class" && catalog[classToArchive] && <section className="spec-form">
        <h2>Archive {catalog[classToArchive][1]}?</h2>
        <p>You can reopen it from Archived Classes.</p>
        <div className="admin-buttons">
          <AdminButton tone="plain" onClick={()=>setModal(null)}>Cancel</AdminButton>
          <AdminButton tone="primary" onClick={()=>{
            toggleStudentClass(setStudentArchived,classToArchive,false);
            setClassToArchive(null);
            navigate(ARCHIVED_CLASSES);
          }}>Archive class</AdminButton>
        </div>
      </section>}
      <input type="file" className="visually-hidden" ref={evidence} tabIndex={-1} accept=".pdf,.jpg,.jpeg,.png" onChange={e=>{const file=e.target.files[0];if(file)setNotice("Attachment selected: "+file.name);}}/>
    </dialog>
  </State.Provider>;

  const showExamAttempt=utility==="assessment" && attempt;
  const showExamAccess=utility==="assessment-access" && assessmentAccess;
  const assessmentResult=assessmentAccess && submissions[assessmentAccess.id];
  const assessmentUnavailable=showExamAccess && (classLifecycle(catalog[assessmentAccess.subject],clock)!=="Active" ||
    clock>=assessmentClosing(assessmentAccess,makeup[assessmentAccess.subject]));
  const assessmentDetails=showExamAccess && !assessmentResult &&
    <AssessmentAccess key={assessmentAccess.id} item={assessmentAccess}
      samplePin={demo && assessmentAccess.id===demoExamId ? demoPin : undefined} hasMakeup={(makeupWindows[studentKey]?.[assessmentAccess.subject] || 0)>clock}
      unavailable={assessmentUnavailable} onStart={pin=>startAssessment(assessmentAccess,pin)} onClose={()=>setUtility(null)}/>;
  function leaveExam(target) {
    if(showExamAttempt) {
      setNotice("Submit the assessment before leaving this page.");
      return;
    }
    setUtility(null);
    navigate(target);
  }
  const examPortal=(showExamAttempt || showExamAccess) && <div className="portal-shell portal-workspace">
    <DesktopRail page={TASKS} navigate={leaveExam} onRequestLogout={()=>showExamAttempt ? setNotice("Submit the assessment before signing out.") : requestSignOut()}/>
    <main className="portal-screen portal-workspace student-exam-page">
      <WorkspaceHeader portal="Student Portal" title="Assessments" unread={notifications.unread}
        onOpen={()=>leaveExam("264:1612")} onHome={()=>leaveExam(HOME)}/>
      {showExamAttempt ? <AssessmentAttempt key={attempt.id} assessment={attempt} subject={classTitle(catalog[attempt.subject])} onComplete={finishAssessment}/> :
        assessmentResult ? <ExamResult assessment={assessmentAccess} result={assessmentResult} subject={classTitle(catalog[assessmentAccess.subject])}
          student={studentAccount?.name || (demo ? demoStudent.name : actor)} faculty={catalog[assessmentAccess.subject]?.[5]?.faculty}
          onTasks={()=>leaveExam(TASKS)} onHome={()=>leaveExam(HOME)}/> :
        <ExamPage step={0} backLabel="Back to Tasks" onBack={()=>leaveExam(TASKS)}>
          <ExamCard><p className="screen-264-1139-p-7">{classTitle(catalog[assessmentAccess.subject])}</p>
            <h2 className="screen-264-1139-p-12">{assessmentAccess.title}</h2>
            {assessmentDetails}
          </ExamCard>
        </ExamPage>}
    </main>
  </div>;

  return <>
    {staffSession==="Admin" ? <AdminPortal sync={sync} onSyncPending={syncPendingRecords} onRequestLogout={requestSignOut}
      demo={demo} hub={demo ? demoHub : sync.hub} catalog={catalog} setCatalog={setCatalog} assessments={assessments} setAssessments={setAssessments}
      memberships={memberships} accessCodes={accessCodes} clock={clock} inProgress={inProgress}
      materials={materials} setMaterials={setMaterials} results={results} accounts={staffAccounts}
      issue={()=>setUtility("issue")} log={log} issueCode={issueCode}
      account={signedInAccount} email={actor} verifyActor={verifyActor} updateAccount={updateAccount}/> :
      staffSession==="Superadmin" ? <SuperadminPortal hub={demo ? demoHub : sync.hub} sync={sync} syncHistory={syncHistory} onSyncPending={syncPendingRecords}
        onCreateInvite={createStaffInvite} onRequestLogout={requestSignOut}
        governance={{catalog,setCatalog,memberships,accounts:staffAccounts,setAccounts:setStaffAccounts,reports,setReports,logs,log,clock,actor,verifyActor,updateAccount,materials,backupSnapshots,previewBackup}}/> :
      examPortal || studentPortal}
    <dialog className={`admin-dialog spec-utility${utility==="issue" ? " report-dialog" : ""}`} ref={utilityDialog}
      aria-labelledby={utility==="issue" ? "issue-title" : undefined}
      aria-label={utility==="study-material" ? "Study module" : utility || undefined} onCancel={()=>setUtility(null)}>
      {accountSettings.some(([kind])=>kind===utility) && <section className="spec-form">
        <h2>{utility}</h2>
        <AccountSettings key={utility} kind={utility} account={signedInAccount} email={actor} verify={verifyActor} onSave={changes=>{
          updateAccount(changes,utility);setUtility(null);setNotice("Account settings updated.");
        }} onClose={()=>setUtility(null)}/>
      </section>}
      {utility==="study-material" && studentMaterial && <section className="spec-form">
        <h2>{studentMaterial.title}</h2>
        {studentMaterial.description && <p>{studentMaterial.description}</p>}
        {studentMaterial.files.map((file,index)=><MaterialViewer key={index} file={file}
          defaultOpen={index===0} showFilename={studentMaterial.files.length>1}/>)}
        <div className="admin-buttons"><AdminButton tone="plain" onClick={()=>setUtility(null)}>Close</AdminButton></div>
      </section>}
      {utility==="issue" && <IssueForm onClose={()=>setUtility(null)} onSubmit={submitIssue}/>}
    </dialog>
    {notice&&<div className="portal-status" role="status">{notice}</div>}
    <SignOutDialog open={confirmSignOut} onCancel={()=>setConfirmSignOut(false)} onConfirm={signOut}/>
  </>;
}

ReactDOM.createRoot(document.getElementById("root")).render(<Shell/>);
