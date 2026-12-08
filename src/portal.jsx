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
const specialControls = new Set(["264:872"]);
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
    const title=page===HOME ? "Welcome, "+(state.studentAccount?.profile?.first || state.studentAccount?.name?.split(" ")[0] || "Student")+"!" :
      portalSections[page]===CLASSES ? "Classes" : portalSections[page]===TASKS ? "Assessments" :
      portalSections[page]===PROFILE ? "Profile" : "Notifications";
    return <WorkspaceHeader nodeProps={props} portal="Student Portal" title={title} unread={unread}
      current={page==="264:1612"} onOpen={state.openNotifications} onHome={state.goHome}/>;
  }
  if(name==="Notification Button" || name==="Notifications button")return <div className="admin-header-actions student-notification-trigger"><NotificationBell unread={unread} current={page==="264:1612"} onOpen={state.openNotifications}/></div>;
  if(id==="264:1633")return <NotificationFeed items={state.notifications.items} topic="Classes, assessments, and account updates"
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
  if(id==="264:846")return React.createElement(tag,props,[...studentSettings,...accountSettings.filter(([label])=>label!=="Email Verification")].map(([label,description])=>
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
  if(name==="Reason input" || /textarea/i.test(name||"")) return <textarea aria-label="Reason" placeholder={contentText(slots)} className="portal-reason"
    onChange={event=>event.currentTarget.setCustomValidity("")}/>;

  if(routeMap[id]||specialControls.has(id)){
    const native=tag==="button";
    const standalone=(native || tag==="a") && !linkedRows.has(id) && actionNames.test(name || "");
    const textAction=id==="264:301" || textActionNames.test(name);
    const buttonStyle=standalone ? (textAction ? " portal-text-action" : " portal-cta") : "";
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

function DesktopRail({ page, navigate, onRequestLogout, mobile=false }) {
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
  return <nav className={"desktop-rail"+(mobile ? " student-exam-rail" : "")} aria-label="Portal navigation">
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

const accessPhotos = [
  {file:"campus-front.png", label:"School building and entrance"},
  {file:"students.png", label:"Two students reading together"},
  {file:"campus-aerial.png", label:"Overhead view of the campus"},
  {file:"campus-courtyard.png", label:"School building from the courtyard"},
  {file:"timoteo-paez.png", label:"Bust of Timoteo Paez above his historical marker"},
];

function DesktopBrand({role, carousel}) {
  const track = React.useRef(null);
  const [active, setActive] = React.useState(0);
  const [hovered, setHovered] = React.useState(false);
  const [focused, setFocused] = React.useState(false);

  const goTo = React.useCallback((index, behavior="auto")=>{
    const viewport = track.current;
    viewport.scrollTo({left:index * viewport.clientWidth, behavior});
  }, []);

  React.useEffect(()=>{
    if (!carousel || hovered || focused) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timer = window.setInterval(()=>{
      if (document.hidden || reducedMotion.matches) return;
      const next = (active + 1) % accessPhotos.length;
      goTo(next, next === 0 ? "instant" : "auto");
    }, 3000);
    return ()=>window.clearInterval(timer);
  }, [active, carousel, focused, goTo, hovered]);

  function move(offset) {
    const next = (active + offset + accessPhotos.length) % accessPhotos.length;
    goTo(next, Math.abs(next - active) > 1 ? "instant" : "auto");
  }

  return <aside className={carousel ? "desktop-brand access-brand-carousel" : "desktop-brand"}
    onPointerEnter={event=>{if (event.pointerType==="mouse") setHovered(true);}}
    onPointerLeave={()=>setHovered(false)}
    onFocus={()=>setFocused(true)}
    onBlur={event=>{if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);}}>
    {carousel ? <div className="access-photo-track" ref={track}
      aria-label="School photos" role="region" aria-roledescription="carousel" tabIndex={0}
      onKeyDown={event=>{
        if (!["ArrowLeft","ArrowRight"].includes(event.key)) return;
        event.preventDefault();
        move(event.key==="ArrowRight" ? 1 : -1);
      }}
      onScroll={({currentTarget})=>{
        if (currentTarget.clientWidth) setActive(Math.round(currentTarget.scrollLeft / currentTarget.clientWidth));
      }}>
      {accessPhotos.map(({file,label}, index)=><div key={file} className="access-photo-slide"
        aria-hidden={index!==active}>
        <img src={"/assets/paez-access-"+file} alt={label} draggable={false}/>
      </div>)}
    </div> : <img className="desktop-brand-art" src="/assets/paez-school-seal.jpg" alt=""/>}
    <div className="desktop-brand-identity">
      <strong>PAEZ</strong>
      <span>{role} Portal</span>
    </div>
    {carousel && <div className="access-photo-controls" role="group" aria-label="Choose a slideshow photo">
      {accessPhotos.map(({file,label}, index)=><button key={file} type="button" className="access-photo-dot"
        aria-label={`Show photo ${index + 1}: ${label}`} aria-current={index===active ? "true" : undefined}
        onClick={()=>goTo(index, Math.abs(index - active) > 1 ? "instant" : "auto")}/>)}
    </div>}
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

function StaffInviteSetup({ invitations, onAccept, onBack }) {
  const [code, setCode] = React.useState("");
  const [invite, setInvite] = React.useState(null);
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const checking = React.useRef(false);

  async function checkCode(event) {
    event.preventDefault();

    if (checking.current) return;

    checking.current = true;
    setBusy(true);
    setError("");

    const enteredCode = code.trim();

    try {
      const previewInvite =
        invitations[enteredCode.toUpperCase()];

      if (previewInvite) {
        setInvite(previewInvite);
        return;
      }

      const response = await fetch(
        "/api/staff/invitations/accept",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "inspect",
            code: enteredCode,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.email || !data.role) {
        throw new Error(
          data.error || "Enter a valid, unused staff invite code."
        );
      }

      setInvite(data);
    } catch (error) {
      setError(
        error.message || "Could not check the invitation."
      );
    } finally {
      checking.current = false;
      setBusy(false);
    }
  }

  if (invite) {
    return (
      <SignupForm
        className="staff-setup"
        invite={invite}
        onBack={onBack}
        onCreate={(fields, recovery) =>
          onAccept(code.trim().toUpperCase(), fields, recovery)
        }
      />
    );
  }

  return (
    <section className="staff-setup">
      <p className="staff-setup-label">STAFF ACCESS</p>
      <h1>Accept a staff invite</h1>
      <p>Enter the code shared by your Superadmin.</p>

      <form onSubmit={checkCode} aria-busy={busy}>
        <label>
          Invite code
          <input
            name="invite"
            value={code}
            disabled={busy}
            onChange={event => {
              setCode(event.target.value);
              setError("");
            }}
            autoCapitalize="none"
            autoComplete="off"
            spellCheck={false}
            required
          />
        </label>

        {error && (
          <p className="staff-invite-error" role="alert">
            {error}
          </p>
        )}

        <button
          className="staff-invite-primary"
          type="submit"
          disabled={busy}
        >
          {busy ? "Checking..." : "Continue"}
        </button>

        <button
          className="access-role-switch return-link"
          type="button"
          disabled={busy}
          onClick={onBack}
        >
          Back to sign-in
        </button>
      </form>
    </section>
  );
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
    [demoPin]:{subject:0,kind:"pin",assessmentId:demoExamId,...demoWindow}
  }));
  const [exemptionRequests,setExemptionRequests]=useWorkspaceState(demo,[]);
  const [attemptLocks,setAttemptLocks]=useWorkspaceState(demo,{});
  const [tabActivity,setTabActivity]=useWorkspaceState(demo,{},demoTabActivity);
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
  const [showClassModules,setShowClassModules]=React.useState(false);
  const [clock,setClock]=React.useState(Date.now);
  const staffNotificationHistory=useWorkspaceState(demo,{});
  const utilityDialog=React.useRef(null);
  const [signupDetails,setSignupDetails]=React.useState(null);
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
  const visibilitySending = React.useRef(false);

async function sendPendingVisibilityEvents(student) {
  if (!student || visibilitySending.current) return;

  visibilitySending.current = true;
  const key = "paez-visibility-v1-" + student;

  try {
    while (true) {
      const queue = JSON.parse(localStorage.getItem(key) || "[]");

      if (!Array.isArray(queue)) {
        throw new Error("The visibility event queue is invalid.");
      }

      // Leave rejected events in the queue, but continue with other events.
      const event = queue.find(item => !item.delivery_error);

      if (!event) break;

      const response = await fetch("/api/assessments/visibility", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(event),
        keepalive: true,
      });

      const current = JSON.parse(localStorage.getItem(key) || "[]");

      if (!Array.isArray(current)) {
        throw new Error("The visibility event queue is invalid.");
      }

      if (response.ok) {
        const remaining = current.filter(
          item => item.event_id !== event.event_id
        );

        if (remaining.length) {
          localStorage.setItem(key, JSON.stringify(remaining));
        } else {
          localStorage.removeItem(key);
        }

        continue;
      }

      // These responses need attention rather than repeated automatic retries.
      if ([400, 403, 404, 405, 422].includes(response.status)) {
        const updated = current.map(item =>
          item.event_id === event.event_id
            ? { ...item, delivery_error: response.status }
            : item
        );

        localStorage.setItem(key, JSON.stringify(updated));
        setNotice("A monitoring event could not be delivered. Tell your teacher.");
        continue;
      }

      // Keep temporary failures, including expired sessions, for a later retry.
      throw new Error(
        "The hub did not accept a visibility event: " + response.status
      );
    }
  } catch (error) {
    console.error("Visibility events are waiting to be sent:", error);
  } finally {
    visibilitySending.current = false;
  }
}

React.useEffect(() => {
  if (demo || role !== "Student" || !actor) return;

  sendPendingVisibilityEvents(actor);

  const timer = setInterval(() => {
    sendPendingVisibilityEvents(actor);
  }, 10000);

  return () => clearInterval(timer);
}, [actor, role, demo]);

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
    if (!demo) return;

    const expiring=catalog.map((entry,index)=>({entry,index,status:classLifecycle(entry,clock)}));
    const autoArchived=expiring.filter(({entry,status})=>status==="Archived" && !entry[5].archivedAt);
    const purging=expiring.filter(({entry,status})=>status==="Purged" && !entry[5].purged);
    const accounts=Object.entries(staffAccounts).filter(([,account])=>account.deletedAt && clock-account.deletedAt>=30*dayMs);
    if(autoArchived.length || purging.length) {
      const purgeSet=new Set(purging.map(({index})=>index));
      const archiveSet=new Set(autoArchived.map(({index})=>index));
      setCatalog(items=>items.map((entry,index)=>purgeSet.has(index) ? ["","","",entry[3],0,{purged:true}] :
        archiveSet.has(index) ? [...entry.slice(0,5),{...entry[5],archivedAt:clock,archivedBy:"System auto-archive"}] : entry));
      if(purgeSet.size) {
        const removed=new Set(assessments.filter(item=>purgeSet.has(item.subject)).map(item=>item.id));
        setAssessments(items=>items.filter(item=>!purgeSet.has(item.subject)));
        setMaterials(items=>items.filter(item=>!purgeSet.has(item.subject)));
        setExemptionRequests(items=>items.filter(item=>!purgeSet.has(item.subject)));
        setAccessCodes(items=>Object.fromEntries(Object.entries(items).filter(([,item])=>!purgeSet.has(item.subject))));
        setAttemptLocks(items=>Object.fromEntries(Object.entries(items).map(([student,locks])=>
          [student,Object.fromEntries(Object.entries(locks).filter(([id])=>!removed.has(id)))])));
        setTabActivity(items=>Object.fromEntries(Object.entries(items).map(([student,entries])=>
          [student,Object.fromEntries(Object.entries(entries).filter(([id])=>!removed.has(id)))])));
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
      setAttemptLocks(removeExpiredAccounts);
      setTabActivity(removeExpiredAccounts);
      setResults(removeExpiredAccounts);
      setExemptionRequests(items=>items.filter(item=>!emails.has(item.studentKey)));
      log("Purged expired accounts",String(emails.size),"System");
    }
  },[clock,demo]);
  React.useEffect(()=>{
    const expired=Object.entries(attemptLocks).flatMap(([student,locks])=>Object.entries(locks).flatMap(([id,lock])=>{
      const draft=lock?.draft;
      const assessment=assessments.find(item=>item.id===id);
      if(!draft || draft.deadline>clock || !assessment || results[student]?.[id])return [];
      return [{student,id,assessment,draft}];
    }));
    if(!expired.length)return;
    setResults(previous=>{
      const next={...previous};
      for(const {student,id,assessment,draft} of expired)next[student]={...next[student],
        [id]:{...gradeAssessment(assessment,draft.questions,draft.responses),expired:true,submittedAt:draft.deadline}};
      return next;
    });
    setAttemptLocks(previous=>{
      const next={...previous};
      for(const {student,id} of expired)next[student]={...next[student],[id]:{...next[student][id],draft:null}};
      return next;
    });
    for(const {student,assessment} of expired)log("Submitted timed-out assessment",assessment.title,"Student",staffAccounts[student]?.name);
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
  React.useEffect(() => {
    let active = true;

    async function restoreSession() {
      try {
        const response = await fetch("/api/auth/session", {
          cache: "no-store",
        });

        if (!response.ok) return;

        const data = await response.json();
        const user = data.user;

        if (!active || !data.signed_in || !user) return;

        const profile = {
          first: user.first_name || "",
          middle: user.middle_name || "",
          last: user.last_name || "",
          suffix: user.name_suffix || "",
          sex: user.sex || "",
          birthdate: user.birthdate || "",
        };

        const name = [profile.first, profile.last]
          .filter(Boolean)
          .join(" ") || user.role;

        setRegisteredAccounts(accounts => ({
          ...accounts,
          [user.email]: {
            role: user.role,
            name,
            profile,
            user_uuid: user.id,
academic: user.academic || null,
          },
        }));

        setActor(user.email);
        setRole(user.role);

        if (user.role === "Student") {
          setPage(HOME);
        } else {
          setStaffSession(user.role);
        }
      } catch {
        // Keep the login screen available if the backend cannot be reached.
      }
    }

    restoreSession();

    return () => {
      active = false;
    };
  }, []);
    React.useEffect(() => {
    if (demo || staffSession !== "Admin" || !actor) return;

    let active = true;

    async function loadTeacherClasses() {
      try {
        const response = await fetch("/api/classes/list", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Could not load classes.");
        }

        const data = await response.json();

        if (!active || !Array.isArray(data.classes)) return;

        const entries = data.classes.map(item => {
          const initials = item.subject
            .split(/\s+/)
            .slice(0, 4)
            .map(word => word[0])
            .join("")
            .toUpperCase()
            .replace(/[^A-Z0-9]/g, "") || "CLASS";

          return [
            initials,
            item.subject,
            item.section,
            item.class_code,
            Number(item.enrolled_count),
            {
              id: item.id,
              grade: item.grade,
              strand: item.strand,
              description: item.description,
              schedule: item.schedule,
              faculty: actor,
              facultyKey: actor,
              archivedAt: item.archived_at ? Date.parse(item.archived_at.replace(" ", "T")) : null,
              createdAt: Date.now(),
            },
          ];
        });

        setCatalog(entries);
        try {
  const moduleResponse = await fetch("/api/modules/list", {
    cache: "no-store",
  });

  const moduleData = await moduleResponse.json();

  if (!moduleResponse.ok || !Array.isArray(moduleData.modules)) {
    throw new Error("Could not load modules.");
  }

  const savedMaterials = moduleData.modules
    .map(module => {
      const subject = entries.findIndex(
        entry => entry[5]?.id === module.class_id
      );

      if (subject === -1) return null;

      return {
        id: module.id,
        title: module.title,
        description: module.description,
        subject,
        visible: Boolean(Number(module.visible)),
        postedAt: Date.parse(module.created_at.replace(" ", "T")),
        files: module.files.map(file => ({
  id: file.id,
  name: file.original_name,
})),
        file: null,
      };
    })
    .filter(Boolean);

  if (active) setMaterials(savedMaterials);
} catch (error) {
  if (active) setNotice("Could not load saved modules.");
}
try {
  const assessmentResponse = await fetch("/api/assessments/list", {
    cache: "no-store",
  });

  const assessmentData = await assessmentResponse.json();

  if (!assessmentResponse.ok || !Array.isArray(assessmentData.assessments)) {
    throw new Error("Could not load assessments.");
  }

  const savedDrafts = assessmentData.assessments
    .map(item => {
      const targets = item.class_ids
        .map(classId => entries.findIndex(entry => entry[5]?.id === classId))
        .filter(index => index !== -1);

      if (!targets.length) return null;

      const inputDate = value =>
        value ? value.replace(" ", "T").slice(0, 16) : "";

      return {
        id: item.id,
        title: item.title,
        type: item.assessment_type,
        instructions: item.instructions,
        state: item.status,
        subject: targets[0],
        targets,
        start: inputDate(item.start_at),
        end: inputDate(item.end_at),
        closedAt: item.closed_at
  ? Date.parse(item.closed_at.replace(" ", "T") + "+08:00")
  : null,
        asynchronous: Boolean(Number(item.is_asynchronous)),
        minutes: String(item.time_limit_minutes ?? ""),
        shuffleQuestions: Boolean(Number(item.shuffle_questions)),
        shuffleChoices: Boolean(Number(item.shuffle_choices)),
        autoLockEnabled: Boolean(Number(item.auto_lock_enabled ?? 1)),
        scoring: item.scoring,
        uniformPoints: String(item.uniform_points),
        scoreRelease: item.score_release,
        releaseAt: inputDate(item.release_at),
        releasedAt: item.released_at
  ? Date.parse(item.released_at.replace(" ", "T") + "+08:00")
  : null,
        questions: item.questions.map(question => ({
          id: question.id,
          kind: question.question_type,
          prompt: question.question_text,
          choices: question.choices,
          answer: question.correct_answer,
          points: String(question.points),
        })),
      };
    })
    .filter(Boolean)
.flatMap(item =>
  item.state === "Published"
    ? item.targets.map(subject => ({ ...item, subject }))
    : [item]
);

  if (active) setAssessments(savedDrafts);
} catch (error) {
  if (active) setNotice("Could not load saved assessments.");
}
      } catch {
        if (active) {
          setNotice("Could not load saved classes. Check the server connection.");
        }
      }
    }

    loadTeacherClasses();

    return () => {
      active = false;
    };
  }, [staffSession, actor, demo]);
    React.useEffect(() => {
    if (demo || staffSession || !actor || role !== "Student") return;

    let active = true;

    async function loadStudentClasses() {
      try {
        const response = await fetch("/api/classes/student", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Could not load classes.");
        }

        const data = await response.json();

        if (!active || !Array.isArray(data.classes)) return;

        const entries = data.classes.map(item => {
          const initials = item.subject
            .split(/\s+/)
            .slice(0, 4)
            .map(word => word[0])
            .join("")
            .toUpperCase()
            .replace(/[^A-Z0-9]/g, "") || "CLASS";

          const faculty = [item.teacher_first, item.teacher_last]
            .filter(Boolean)
            .join(" ") || "Teacher";

          return [
            initials,
            item.subject,
            item.section,
            item.class_code,
            0,
            {
              id: item.id,
              grade: item.grade,
              strand: item.strand,
              description: item.description,
              schedule: item.schedule,
              faculty,
              createdAt: Date.now(),
            },
          ];
        });

        setCatalog(entries);

        setMemberships(previous => ({
          ...previous,
          [actor]: entries.map((_, index) => index),
        }));
        try {
  const moduleResponse = await fetch("/api/modules/list", {
    cache: "no-store",
  });

  const moduleData = await moduleResponse.json();

  if (!moduleResponse.ok || !Array.isArray(moduleData.modules)) {
    throw new Error("Could not load modules.");
  }

  const savedMaterials = moduleData.modules
    .map(module => {
      const subject = entries.findIndex(
        entry => entry[5]?.id === module.class_id
      );

      if (subject === -1) return null;

      return {
        id: module.id,
        title: module.title,
        description: module.description,
        subject,
        visible: Boolean(Number(module.visible)),
        postedAt: Date.parse(module.created_at.replace(" ", "T")),
        files: module.files.map(file => ({
          id: file.id,
          name: file.original_name,
        })),
        file: null,
      };
    })
    .filter(Boolean);

  if (active) setMaterials(savedMaterials);
} catch (error) {
  if (active) setNotice("Could not load saved modules.");
}
try {
  const response = await fetch("/api/assessments/student", {
    cache: "no-store",
  });

  const data = await response.json();

  if (!response.ok || !Array.isArray(data.assessments)) {
    throw new Error("Could not load assessments.");
  }

  const savedAssessments = data.assessments
    .map(item => {
      const subject = entries.findIndex(
        entry => entry[5]?.id === item.class_id
      );

      if (subject === -1) return null;

      const inputDate = value =>
        value ? value.replace(" ", "T").slice(0, 16) : "";

      return {
        id: item.id,
        classId: item.class_id,
        title: item.title,
        type: item.assessment_type,
        instructions: item.instructions,
        state: "Published",
        subject,
        start: inputDate(item.start_at),
        end: inputDate(item.end_at),
        closedAt: item.closed_at
  ? Date.parse(item.closed_at.replace(" ", "T") + "+08:00")
  : null,
        asynchronous: Boolean(Number(item.is_asynchronous)),
        autoLockEnabled: Boolean(Number(item.auto_lock_enabled ?? 1)),
        minutes: String(item.time_limit_minutes ?? ""),
        scoreRelease: item.score_release,
        questionCount: Number(item.question_count),
        questions: [],
        serverAssessment: true,
      };
    })
    .filter(Boolean);

  if (active) setAssessments(savedAssessments);
  try {
  const assessmentIds = [...new Set(savedAssessments.map(item => item.id))];

  const loadedResults = await Promise.all(
    assessmentIds.map(async id => {
      const response = await fetch(
        "/api/assessments/result?assessment_id=" + encodeURIComponent(id),
        { cache: "no-store" }
      );

      // A 404 means there is no submitted result for this assessment.
      if (response.status === 404) return null;

      const data = await response.json();

      if (!response.ok || !data.result) {
        throw new Error("Could not load a result.");
      }

      const result = data.result;

      return [
        id,
        {
          score: result.score,
          total: result.total_points,
          correctCount: result.correct_count,
          scoreReleased: result.score_released,
          submittedAt: Date.parse(
            result.submitted_at.replace(" ", "T") + "+08:00"
          ),
        },
      ];
    })
  );

  if (active) {
    setResults(previous => ({
      ...previous,
      [actor]: Object.fromEntries(loadedResults.filter(Boolean)),
    }));
  }
} catch (error) {
  if (active) setNotice("Could not load submitted assessment results.");
}
} catch (error) {
  if (active) setNotice("Could not load assessments.");
}
      } catch {
        if (active) {
          setNotice("Could not load enrolled classes. Check the server connection.");
        }
      }
    }

    loadStudentClasses();

    return () => {
      active = false;
    };
  }, [actor, role, staffSession, demo]);
  async function signIn(username, password) {
    const email = username.trim().toLowerCase();

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        return data.error || "Sign-in is unavailable.";
      }

      // Only open the portal that matches the database account.
      if (data.user.role !== role) {
        await fetch("/api/auth/logout", { method: "POST" });
        return "This account belongs to a different portal.";
      }

      const sessionResponse = await fetch("/api/auth/session", {
        cache: "no-store",
      });

      if (!sessionResponse.ok) {
        await fetch("/api/auth/logout", { method: "POST" });
        return "Could not load your account. Please try again.";
      }

      const sessionData = await sessionResponse.json();
      const user = sessionData.user;

      if (!user) {
        await fetch("/api/auth/logout", { method: "POST" });
        return "Could not load your account. Please try again.";
      }

      const profile = {
        first: user.first_name || "",
        middle: user.middle_name || "",
        last: user.last_name || "",
        suffix: user.name_suffix || "",
        sex: user.sex || "",
        birthdate: user.birthdate || "",
      };

      const name = [profile.first, profile.last]
        .filter(Boolean)
        .join(" ") || user.role;

      setRegisteredAccounts(accounts => ({
        ...accounts,
        [email]: {
          role: user.role,
          name,
          profile,
          user_uuid: user.id,
          academic: user.academic || null,
        },
      }));

      setActor(email);

      if (data.user.role === "Student") {
        navigate(HOME);
      } else {
        openStaffWorkspace();
      }
    } catch {
      return "Cannot reach the login server. Check that both servers are running.";
    }
  }
  function log(action,detail="",roleOverride,nameOverride) {
    const role=roleOverride || staffSession || "Student";
    setSync(previous=>({...previous,pending:previous.pending+1}));
    const environment=demo ? demoHub.name+" (demo)" : "Local preview";
    setLogs(items=>[{id:crypto.randomUUID(),time:Date.now(),name:nameOverride || (roleOverride==="System" ? "System" : staffAccounts[actor]?.name || role),role,action,detail,environment},...items]);
  }
  async function issueCode(data) {
    if(classLifecycle(catalog[data.subject])!=="Active")throw new Error("Inactive class.");
    const code=await previewCode(data.kind,{end:data.end,reserved:demo ? demoPin : undefined});
    setAccessCodes(items=>({...items,[code]:data}));
    log(data.kind==="makeup" ? "Generated exemption token" : "Generated session PIN",classTitle(catalog[data.subject]));
    return code;
  }
  function sendExemptionToken(code,data) {
    const now=Date.now();
    const token=accessCodes[code];
    if(!token || token.kind!=="makeup" || token.used || token.sentAt || !token.studentKey || !token.assessmentId || now>=token.end ||
      token.requestId!==data.requestId)return false;
    const request=exemptionRequests.find(item=>item.id===token.requestId);
    if(token.requestId && (!request || request.approvedAt || request.studentKey!==token.studentKey ||
      request.assessmentId!==token.assessmentId || request.subject!==token.subject ||
      !isClassFaculty(catalog[token.subject]?.[5],actor,staffAccounts[actor]?.name,demo)))return false;
    setAccessCodes(items=>({...items,[code]:{...items[code],sentAt:now}}));
    if(request)setExemptionRequests(items=>items.map(item=>item.id===request.id ? {...item,approvedAt:now} : item));
    log("Sent exemption token",classTitle(catalog[token.subject]));
    return true;
  }
  const studentKey=actor || "demo";
  const studentClasses=memberships[studentKey] || (demo ? [0] : []);
  function joinWithCode(code) {
    const normalizedCode=code.trim().toUpperCase();
    const classIndex=catalog.findIndex(entry=>entry[3]===normalizedCode);
    const access=accessCodes[normalizedCode] || (classIndex>=0 ? {subject:classIndex,start:0,end:Infinity} : null);
    const now=Date.now();
    if(!access || access.kind==="makeup" || now<access.start || now>=access.end || classLifecycle(catalog[access.subject])!=="Active")return false;
    if(!studentClasses.includes(access.subject)) {
      setMemberships(items=>({...items,[studentKey]:[...studentClasses,access.subject]}));
      setCatalog(items=>items.map((entry,index)=>index===access.subject ? [...entry.slice(0,4),entry[4]+1,entry[5]] : entry));
    }
    log("Redeemed classroom code",classTitle(catalog[access.subject]));
    return access;
  }

  async function createStaffInvite(role, email) {
    if (
      staffSession !== "Superadmin" ||
      !["Admin", "Superadmin"].includes(role)
    ) {
      return null;
    }

    email = email.trim().toLowerCase();

    if (!acceptsEmail(role, email)) {
      return null;
    }

    if (!demo) {
      const response = await fetch("/api/staff/invitations/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role, email }),
      });

      const data = await response.json();

      if (!response.ok || !data.code) {
        throw new Error(data.error || "Could not create the invitation.");
      }

      return data.code;
    }

    if (Object.hasOwn(registeredAccounts, email)) {
      return null;
    }

    const code = await previewCode("invite");

    setStaffInvitations(items => ({
      ...items,
      [code]: { role, email },
    }));

    return code;
  }

  async function acceptStaffInvite(code, fields, recovery) {
    if (!demo) {
      try {
        const response = await fetch("/api/staff/invitations/accept", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "accept",
            code: code.trim(),
            fields,
            recovery,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          return data.error || "Could not create the staff account.";
        }

        setRole(data.role);
        navigate(START);
        setNotice(
          "Staff account created. Sign in with your email and password."
        );

        return "";
      } catch {
        return "Could not reach the Hub. Please try again.";
      }
    }

    const invite = staffInvitations[code];

    if (!invite || Object.hasOwn(staffAccounts, invite.email)) {
      return "This invite is no longer available.";
    }

    const salt = crypto.randomUUID();
    const passwordDigest = await staffPasswordDigest(
      fields.password,
      salt
    );
    const name = profileName(fields);

    const recoveryHashes = await Promise.all(
      recovery.map(async ({ question, answer }) => ({
        question,
        digest: await staffPasswordDigest(
          normalizeRecovery(answer),
          salt
        ),
      }))
    );

    setStaffAccounts(accounts => ({
      ...accounts,
      [invite.email]: {
        role: invite.role,
        name,
        profile: accountProfile(fields),
        user_uuid: crypto.randomUUID(),
        salt,
        passwordDigest,
        recovery: recoveryHashes,
      },
    }));

    setStaffInvitations(items =>
      Object.fromEntries(
        Object.entries(items).filter(
          ([, item]) => item.email !== invite.email
        )
      )
    );

    log("Created staff account", name, invite.role, name);
    setRole(invite.role);
    navigate(START);
    setNotice(
      "Staff account created. Sign in with your email and password."
    );

    return "";
  }

  function action(id){
    if(id==="264:872"){requestSignOut();return;}
    if(id==="264:78"){setModal("account-recovery");return;}
    if(id==="264:813"){setUtility("Email Verification");return;}
    if (id === "264:432" || id === "264:1982") {
      if (!demo) {
        const academic = staffAccounts[actor]?.academic;

        const complete = academic &&
          ["grade", "strand", "section"].every(field =>
            typeof academic[field] === "string" &&
            academic[field].trim() !== ""
          );

        if (!complete) {
          setModal(null);
          setUtility("Academic Details");
          setNotice(
            "Save your grade, strand, and section before joining a class."
          );
          return;
        }
      }

      const code = document.querySelector(
        '[aria-label="Class code"]'
      )?.value.trim();

      if (!code) {
        setNotice("Enter a class code first.");
        return;
      }

      if (demo) {
        const access = joinWithCode(code);

        if (!access) {
          setNotice("Enter a valid demo class code.");
          return;
        }

        setNotice(
          "Joined " + classTitle(catalog[access.subject]) + "."
        );
        viewClass(access.subject);
        return;
      }

      (async () => {
        try {
          const response = await fetch("/api/classes/join", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ code }),
          });

          const data = await response.json();

          if (!response.ok) {
            if (data.code === "ACADEMIC_DETAILS_REQUIRED") {
              setModal(null);
              setUtility("Academic Details");
            }

            setNotice(
              data.error || "Could not join the class."
            );
            return;
          }

          window.location.reload();
        } catch {
          setNotice(
            "Could not reach the server. Please try again."
          );
        }
      })();

      return;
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
  async function completeSignup(fields, recovery) {
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fields, recovery }),
      });

      const data = await response.json();

      if (!response.ok) {
        return data.error || "Account creation failed.";
      }

      setSignupDetails({
        name: profileName(fields),
        username: fields.email.trim().toLowerCase(),
      });

      navigate(ACCOUNT_CREATED);
      return "";
    } catch {
      return "Cannot reach the registration server. Check that both servers are running.";
    }
  }
async function submitIssue(data) {
  if (demo) {
    const role = staffSession || "Student";
    const reporter = staffAccounts[actor];

    setReports(items => [{
      ...data,
      id: visibilityUuid(),
      number: items.length + 1,
      reporter: reporter?.name || role,
      reporterKey: actor,
      role,
      section: catalog[studentClasses[0]]?.[2],
      environment: "Local preview",
      time: Date.now(),
      status: "Open",
      notes: "",
    }, ...items]);
  } else {
    const response = await fetch("/api/support/reports", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({
        action: "create",
        kind: data.kind,
        summary: data.summary,
        description: data.description,
        rating: data.rating,
        device: data.device,
      }),
    });

    const result = await response.json();

    if (!response.ok || !result.report?.id) {
      throw new Error(result.error || "Could not submit your report.");
    }

    const report = normalizeSupportReport(result.report);

    setReports(items => [
      report,
      ...items.filter(item => item.id !== report.id),
    ]);
  }

  log("Submitted issue report", data.kind);
  setUtility(null);
  setNotice("Report sent to Super Admin.");
}

const [supportState, setSupportState] = React.useState({
  loading: false,
  error: "",
});

React.useEffect(() => {
  if (demo || staffSession !== "Superadmin" || !actor) {
    setSupportState({loading: false, error: ""});
    return;
  }

  let active = true;
  let loading = false;
  const controller = new AbortController();

  async function loadSupportReports() {
    if (loading) return;
    loading = true;

    if (active) setSupportState({loading: true, error: ""});

    try {
      const response = await fetch("/api/support/reports", {
        cache: "no-store",
        signal: controller.signal,
      });

      const data = await response.json();

      if (!response.ok || !Array.isArray(data.reports)) {
        throw new Error(data.error || "Could not load support reports.");
      }

      if (!active) return;

      setReports(data.reports.map(normalizeSupportReport));
      setSupportState({loading: false, error: ""});
    } catch (error) {
      if (active && error.name !== "AbortError") {
        setSupportState({
          loading: false,
          error: error.message || "Could not load support reports.",
        });
      }
    } finally {
      loading = false;
    }
  }

  loadSupportReports();
  const timer = setInterval(loadSupportReports, 10000);

  return () => {
    active = false;
    controller.abort();
    clearInterval(timer);
  };
}, [demo, staffSession, actor]);
async function requestExemption(data) {
  if (!exemptionOptions.some(item =>
    item.id === data.assessmentId && item.subject === data.subject
  )) {
    return "This assessment is unavailable for exemption requests.";
  }

  if (exemptionRequests.some(item =>
    item.studentKey === studentKey &&
    item.assessmentId === data.assessmentId &&
    !item.approvedAt
  )) {
    return "A request for this assessment already exists.";
  }

  let requestId = visibilityUuid();
  let requestedAt = Date.now();

  if (!demo) {
    const classId = catalog[data.subject]?.[5]?.id;

    if (!classId) {
      throw new Error("The selected class is unavailable.");
    }

    const body = new FormData();
    body.append("assessment_id", data.assessmentId);
    body.append("class_id", classId);
    body.append("reason", data.reason);

    if (data.file) {
      body.append("supporting_file", data.file);
    }

    const response = await fetch("/api/assessments/request-exemption", {
      method: "POST",
      body,
    });

    const result = await response.json();

    if (!response.ok || !result.id) {
      throw new Error(result.error || "Could not submit the request.");
    }

    requestId = result.id;
    requestedAt = Date.parse(
      result.requested_at.replace(" ", "T") + "+08:00"
    );
  }

  setExemptionRequests(items => [{
    ...data,
    id: requestId,
    studentKey,
    studentName: studentAccount?.name || "Student",
    time: requestedAt,
    status: "Pending",
  }, ...items]);

  log("Requested exemption token", classTitle(catalog[data.subject]));
  setModal("264:1603");
}
async function verifyActor(password) {
  if (demo) {
    const account = staffAccounts[actor];

    return Boolean(
      account &&
      await staffPasswordDigest(password, account.salt) ===
        account.passwordDigest
    );
  }

  const response = await fetch("/api/account/security-questions", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({
      action: "load",
      current_password: password,
    }),
  });

  const data = await response.json();

  if (!response.ok || !Array.isArray(data.questions)) {
    throw new Error(data.error || "Could not verify your password.");
  }

  return data;
}
  function finishAssessment(result) {
    if (attempt?.serverAssessment) {
  try {
    sessionStorage.setItem("paez-assessment-result", JSON.stringify({
      assessmentId: attempt.id,
      student: actor,
    }));
  } catch (error) {
    console.error("Could not remember the result screen.", error);
  }
}
    try {
  sessionStorage.removeItem("paez-active-assessment");
} catch (error) {
  console.error("Could not clear the active assessment.", error);
}
    setResults(items=>({...items,[studentKey]:{...items[studentKey],[attempt.id]:result}}));
    clearAttempt(result.submittedAt,result.expired ? "Time expired" : "Assessment submitted");
    log("Submitted assessment",attempt.title);
    setUtility("assessment-access");
    window.scrollTo(0,0);
  }
  function updateTabActivity(student,id,update) {
    setTabActivity(items=>{
      const events=items[student]?.[id] || [];
      const next=update(events);
      return next===events ? items : {...items,[student]:{...items[student],[id]:next}};
    });
  }
  function visibilityUuid() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  const hex = Array.from(bytes, byte =>
    byte.toString(16).padStart(2, "0")
  ).join("");

  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20),
  ].join("-");
}
function recordTabVisibility(hidden,time,outcome="Visible again",lockVersion=0) {
  const eventId = hidden ? visibilityUuid() : null;

  updateTabActivity(
    studentKey,
    attempt.id,
    events => updateTabIntervals(events, hidden, time, outcome, eventId)
  );

  if (
  outcome === "Visible again" &&
  attempt.serverAssessment &&
  attempt.attemptId
) {
    const visibilityEvent = {
      event_id: visibilityUuid(),
      attempt_id: attempt.attemptId,
      event_type: hidden ? "hidden" : "visible",
      occurred_ms: time,
      lock_version: lockVersion,
    };

try {
  const key = "paez-visibility-v1-" + actor;
  const queue = JSON.parse(localStorage.getItem(key) || "[]");

  if (!Array.isArray(queue)) {
    throw new Error("The visibility event queue is invalid.");
  }

  queue.push(visibilityEvent);
  localStorage.setItem(key, JSON.stringify(queue));

  sendPendingVisibilityEvents(actor);
} catch (error) {
  console.error("Could not save the visibility event on this device:", error);
  setNotice("Could not save a monitoring event. Tell your teacher.");
}
  }
}
  function reviewTabEvent(assessment,student,eventId) {
    const details=catalog[assessment.subject]?.[5];
    if(staffSession!=="Admin" || !isClassFaculty(details,actor,staffAccounts[actor]?.name,demo))return;
    const reviewedAt=Date.now();
    updateTabActivity(student,assessment.id,events=>events.map(event=>event.id===eventId && event.reviewedAt==null ?
      {...event,reviewedAt} : event));
  }
  function clearAttempt(time=Date.now(),outcome="Attempt ended") {
    if(attempt){
      recordTabVisibility(false,time,outcome);
      setInProgress(items=>({...items,[attempt.id]:(items[attempt.id] || []).filter(key=>key!==studentKey)}));
    }
    setAttempt(null);
  }
  function openAssessment(item,token="") {
    if (item.serverAssessment) {
  try {
    if (submissions[item.id]) {
      sessionStorage.setItem("paez-assessment-result", JSON.stringify({
        assessmentId: item.id,
        student: actor,
      }));
    } else {
      sessionStorage.removeItem("paez-assessment-result");
    }
  } catch (error) {
    console.error("Could not remember the assessment screen.", error);
  }
}
    setAssessmentAccess({id:item.id,token});
    setUtility("assessment-access");
    window.scrollTo(0,0);
  }
  function startAssessment(item,code,kind) {
  if (item.serverAssessment) {
  return (async () => {
if (!["pin", "resume", "makeup"].includes(kind)) {
  throw new Error("Choose a valid assessment access method.");
}

    const response = await fetch("/api/assessments/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
body: JSON.stringify({
  assessment_id: item.id,
  class_id: item.classId,
  ...(kind === "makeup"
    ? {exemption_token: String(code || "").trim()}
    : kind === "resume"
      ? {resume: true}
      : {pin: String(code || "").trim()}),
}),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Could not start the assessment.");
    }

    if (!data.attempt || !Array.isArray(data.questions) || !data.questions.length) {
      throw new Error("The server returned an incomplete assessment.");
    }

    const deadline = Date.parse(
      data.attempt.deadline_at.replace(" ", "T") + "+08:00"
    );

    const questions = data.questions.map(question => ({
      id: question.id,
      kind: question.question_type,
      prompt: question.question_text,
      choices: question.choices,
      optionOrder: question.option_order,
      points: Number(question.points),
    }));

    const responses = Object.fromEntries(
      (data.answers || []).map(answer => [
        answer.question_id,
        answer.response,
      ])
    );

    setAttempt({
      ...item, scoring: "custom",
     attemptId: data.attempt.id,
visibilityHiddenCount: Number(data.attempt.visibility_hidden_count ?? 0),
visibilityLockVersion: Number(data.attempt.visibility_lock_version ?? 0),
visibilityLockedAt: data.attempt.visibility_locked_at,
questions,
      closing: deadline,
      draft: { deadline, responses, flags: {}, index: 0 },
    });
    try {
  const saved = JSON.parse(
    sessionStorage.getItem("paez-active-assessment") || "null"
  );

  sessionStorage.setItem("paez-active-assessment", JSON.stringify({
    assessmentId: item.id,
    classId: item.classId,
    student: actor,
    attemptId: data.attempt.id,
    questionIndex: saved?.attemptId === data.attempt.id
      ? saved.questionIndex
      : 0,
      questionIndex: saved?.attemptId === data.attempt.id
  ? saved.questionIndex
  : 0,
review: saved?.attemptId === data.attempt.id
  ? saved.review === true
  : false,
  flags: saved?.attemptId === data.attempt.id
  ? saved.flags
  : {},
  details: saved?.attemptId === data.attempt.id
  ? saved.details === true
  : false,
  }));
} catch (error) {
  console.error("Could not remember the active assessment.", error);
}
    setUtility("assessment");
    window.scrollTo(0, 0);
    return true;
    })();
}
    const now=Date.now();
    if(item.state!=="Published" || !studentClasses.includes(item.subject) ||
      classLifecycle(catalog[item.subject])!=="Active" || results[studentKey]?.[item.id])return false;
    const lock=attemptLocks[studentKey]?.[item.id];
    const saved=lock?.draft ? lock : null;
    if(saved && !saved.unlockedAt)return false;
    const access=accessCodes[code];
    if(!saved && (!/^\d{4}$/.test(code) || access?.kind!==kind || access.subject!==item.subject ||
      access.assessmentId!==item.id || now<access.start || now>=access.end || access.used || (access.studentKey && access.studentKey!==studentKey)))return false;
    const closing=saved?.draft.deadline ?? (kind==="makeup" ? access.end : assessmentClosing(item));
    if(!saved && (now>=closing || (kind==="pin" && now<scheduleTime(item.start))))return false;
    if(!saved && kind==="makeup")setAccessCodes(items=>({...items,[code]:{...access,used:true}}));
    if(saved)setAttemptLocks(items=>({...items,[studentKey]:{...items[studentKey],[item.id]:{...saved,draft:null}}}));
    setAttempt({...item,closing,draft:saved?.draft});
    setInProgress(items=>({...items,[item.id]:[...new Set([...(items[item.id] || []),studentKey])]}));
    setUtility("assessment");
    window.scrollTo(0,0);
    return true;
  }
  function lockAssessment(draft,time) {
    setAttemptLocks(items=>{
      const previous=items[studentKey]?.[attempt.id];
      const history=previous ? [...previous.history,{time:previous.time,reason:previous.reason,
        unlockedAt:previous.unlockedAt,unlockedBy:previous.unlockedBy}] : [];
      return {...items,[studentKey]:{...items[studentKey],[attempt.id]:{time,reason:"Assessment tab hidden three times",draft,history}}};
    });
    clearAttempt(time,"Attempt locked");
    setUtility("assessment-access");
    log("Locked assessment attempt",attempt.title);
    window.scrollTo(0,0);
  }
  function unlockAssessment(item,studentKey) {
    const current=attemptLocks[studentKey]?.[item.id];
    if(!current?.draft || current.unlockedAt || results[studentKey]?.[item.id])return false;
    setAttemptLocks(items=>({...items,[studentKey]:{...items[studentKey],[item.id]:{
      ...current,unlockedAt:Date.now(),unlockedBy:staffAccounts[actor]?.name || "Your teacher"
    }}}));
    log("Unlocked assessment attempt",item.title);
    return true;
  }
async function updateAccount(changes, action) {
  let savedChanges = {...changes};

if ("recoveryAnswers" in changes) {
  if (!Array.isArray(changes.recoveryAnswers) ||
      changes.recoveryAnswers.length !== 3) {
    throw new Error("Choose three security questions.");
  }

  if (demo) {
    if (!await verifyActor(changes.currentPassword)) {
      throw new Error("Your current password is incorrect.");
    }

    const existing = staffAccounts[actor]?.recovery || [];

    const recovery = await Promise.all(
      changes.recoveryAnswers.map(async item => {
        const answer = normalizeRecovery(item.answer);
        const retained = existing.find(
          saved => saved.question === item.question
        );

        if (!answer) {
          if (!retained) {
            throw new Error("Enter an answer for each new question.");
          }

          return retained;
        }

        if (!recoveryPattern.test(answer)) {
          throw new Error("Use letters and spaces for each answer.");
        }

        return {
          question: item.question,
          digest: await staffPasswordDigest(
            answer,
            staffAccounts[actor].salt
          ),
        };
      })
    );

    savedChanges = {recovery};
  } else {
    const response = await fetch("/api/account/security-questions", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({
        action: "save",
        current_password: changes.currentPassword,
        questions: changes.recoveryAnswers,
      }),
    });

    const data = await response.json();

    if (!response.ok || !Array.isArray(data.questions)) {
      throw new Error(
        data.error || "Could not save your security questions."
      );
    }

    savedChanges = {
      recovery: data.questions.map(question => ({question})),
    };
  }
} else if ("newPassword" in changes) {
    if (typeof changes.currentPassword !== "string" ||
        typeof changes.newPassword !== "string") {
      throw new Error("Enter your current and new passwords.");
    }

    if (demo) {
      if (!await verifyActor(changes.currentPassword)) {
        throw new Error("Your current password is incorrect.");
      }

      savedChanges = {
        passwordDigest: await staffPasswordDigest(
          changes.newPassword,
          staffAccounts[actor].salt
        ),
      };
    } else {
      const response = await fetch("/api/account/change-password", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
          current_password: changes.currentPassword,
          new_password: changes.newPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not change your password.");
      }

      log(action);
      return;
    }
} else if (!demo && changes.academic) {
    sectionStatusRevision.current += 1;
  const response = await fetch("/api/account/academic", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({
      academic: changes.academic,
    }),
  });

  const data = await response.json();

  if (!response.ok || !data.academic) {
    throw new Error(
      data.error || "Could not save your academic details."
    );
  }

  sectionStatusRevision.current += 1;

  savedChanges = {
    academic: data.academic,
  };
} else if (!demo && changes.profile) {
    const response = await fetch("/api/account/profile", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({
        profile: changes.profile,
      }),
    });

    const data = await response.json();

    if (!response.ok || !data.profile) {
      throw new Error(data.error || "Could not save your profile.");
    }

    savedChanges = {
      ...changes,
      profile: data.profile,
      name: data.name,
    };
  }

  setStaffAccounts(items => ({
    ...items,
    [actor]: {
      ...items[actor],
      ...savedChanges,
      is_synced: 0,
    },
  }));

  log(action);
}
  const signedInAccount=staffAccounts[actor];
    const sectionStatusRevision = React.useRef(0);
  const [sectionStatusError, setSectionStatusError] = React.useState("");

  React.useEffect(() => {
    if (demo || role !== "Student" || !actor) return;

    let active = true;
    let checking = false;
    const controller = new AbortController();

    async function refreshSectionStatus() {
      if (checking) return;
      checking = true;

      const revision = sectionStatusRevision.current;

      try {
        const response = await fetch("/api/account/section-status", {
          cache: "no-store",
          signal: controller.signal,
        });
        const result = await response.json();

        if (
          !response.ok ||
          result.account?.toLowerCase() !== actor.toLowerCase() ||
          !Object.prototype.hasOwnProperty.call(result, "academic")
        ) {
          throw new Error(
            result.error || "Could not refresh section verification."
          );
        }

        if (active && revision === sectionStatusRevision.current) {
          setSectionStatusError("");

          setStaffAccounts(items => {
            if (
              !items[actor] ||
              JSON.stringify(items[actor].academic) ===
                JSON.stringify(result.academic)
            ) {
              return items;
            }

            return {
              ...items,
              [actor]: {
                ...items[actor],
                academic: result.academic,
              },
            };
          });
        }
      } catch (error) {
        if (active && error.name !== "AbortError") {
          setSectionStatusError(
            "Could not refresh section verification. Reconnect and try again."
          );
        }
      } finally {
        checking = false;
      }
    }

    function refreshWhenVisible() {
      if (!document.hidden) refreshSectionStatus();
    }

    refreshSectionStatus();

    const timer = setInterval(refreshSectionStatus, 10000);

    window.addEventListener("focus", refreshWhenVisible);
    document.addEventListener("visibilitychange", refreshWhenVisible);

    return () => {
      active = false;
      controller.abort();
      clearInterval(timer);
      window.removeEventListener("focus", refreshWhenVisible);
      document.removeEventListener(
        "visibilitychange",
        refreshWhenVisible
      );
    };
  }, [demo, role, actor]);
  const studentAccount=signedInAccount?.role==="Student" ? {...signedInAccount,email:actor} : demo ? demoStudent : null;
  const archivedForStudent=studentArchived[studentKey] || [];
  const mutedForStudent=studentMuted[studentKey] || [];
  const enrolledClasses=studentClasses.filter(index=>["Active","Archived"].includes(classLifecycle(catalog[index],clock)));
  const activeClasses=enrolledClasses.filter(index=>classLifecycle(catalog[index],clock)==="Active" && !archivedForStudent.includes(index));
  const archivedClasses=enrolledClasses.filter(index=>!activeClasses.includes(index));
  const selectedClass=enrolledClasses.includes(activeStudentClass) ? catalog[activeStudentClass] : null;
  const submissions=results[studentKey] || {};
  const studentLocks=attemptLocks[studentKey] || {};
  const classAssessments=assessments.filter(item=>item.state==="Published" && enrolledClasses.includes(item.subject));
  React.useEffect(() => {
  if (demo || role !== "Student" || !actor) return;

  let saved;
  try {
    saved = JSON.parse(
      sessionStorage.getItem("paez-assessment-result") || "null"
    );
  } catch {
    return;
  }

  if (!saved || saved.student !== actor) return;

  const item = classAssessments.find(
    assessment =>
      assessment.serverAssessment &&
      assessment.id === saved.assessmentId
  );

  // Wait until the assessment and its submitted result have loaded.
  if (!item || !submissions[item.id]) return;

  setAssessmentAccess({ id: item.id, token: "" });
  setUtility("assessment-access");
}, [actor, role, demo, assessments, catalog, memberships, results]);
  const resumeStarted = React.useRef(false);

React.useEffect(() => {
  if (demo || role !== "Student" || !actor || resumeStarted.current) return;

  let saved;
  try {
    saved = JSON.parse(sessionStorage.getItem("paez-active-assessment") || "null");
  } catch {
    return;
  }

  if (!saved || saved.student !== actor) return;

  const item = classAssessments.find(
    assessment =>
      assessment.serverAssessment &&
      assessment.id === saved.assessmentId &&
      assessment.classId === saved.classId
  );

  // Wait until the student's assessments have loaded.
  if (!item) return;

  resumeStarted.current = true;
  setAssessmentAccess({ id: item.id, token: "" });

startAssessment(item, "", "resume").catch(async error => {
  try {
    const attemptResponse = await fetch(
      "/api/assessments/attempt?assessment_id=" +
        encodeURIComponent(item.id),
      { cache: "no-store" }
    );

    if (!attemptResponse.ok) throw error;

    const attemptData = await attemptResponse.json();

    if (
      attemptData.attempt?.id !== saved.attemptId ||
      attemptData.attempt?.status !== "Submitted"
    ) {
      throw error;
    }

    const resultResponse = await fetch(
      "/api/assessments/result?assessment_id=" +
        encodeURIComponent(item.id),
      { cache: "no-store" }
    );

    const resultData = await resultResponse.json();

    if (!resultResponse.ok || !resultData.result) {
      throw new Error("Could not load the submitted result.");
    }

    const result = resultData.result;

    setResults(previous => ({
      ...previous,
      [actor]: {
        ...previous[actor],
        [item.id]: {
          score: result.score,
          total: result.total_points,
          correctCount: result.correct_count,
          scoreReleased: result.score_released,
          submittedAt: Date.parse(
            result.submitted_at.replace(" ", "T") + "+08:00"
          ),
        },
      },
    }));

    try {
      sessionStorage.setItem("paez-assessment-result", JSON.stringify({
        assessmentId: item.id,
        student: actor,
      }));
      sessionStorage.removeItem("paez-active-assessment");
    } catch (storageError) {
      console.error("Could not remember the result screen.", storageError);
    }

    setUtility("assessment-access");
  } catch (lookupError) {
    setNotice(lookupError.message || "Could not resume the assessment.");
  }
});
}, [actor, role, demo, assessments, catalog, memberships]);
  const visibleMaterials=materials.filter(item=>item.visible && item.files?.length && enrolledClasses.includes(item.subject));
  const availableExam=classAssessments.filter(item=>activeClasses.includes(item.subject) && isExam(item) && !submissions[item.id] &&
    !studentLocks[item.id] && clock>=scheduleTime(item.start) && clock<assessmentClosing(item)).sort((a,b)=>assessmentClosing(a)-assessmentClosing(b))[0];
  const currentClass=activeClasses.find(index=>Object.values(accessCodes).some(code=>code.kind==="pin" && code.subject===index && clock>=code.start && clock<code.end)) ??
    availableExam?.subject ?? activeClasses[0];
  const latestAssessment=classAssessments.filter(item=>submissions[item.id])
    .sort((a,b)=>submissions[b.id].submittedAt-submissions[a.id].submittedAt)[0];
  const workProps={catalog,assessments:classAssessments,materials:visibleMaterials,results:submissions,locks:studentLocks,clock,
    onOpen:openAssessment,onMaterial:openStudentMaterial,attempt};
  function viewClass(index,modules=false) {
    setActiveStudentClass(index);
    setShowClassModules(modules);
    navigate(CLASS_DETAIL);
  }
  const restoredStudentLocation = React.useRef(null);

React.useEffect(() => {
  if (demo || role !== "Student" || !actor) {
    restoredStudentLocation.current = null;
    return;
  }

  // Wait until the student's class list has loaded, including an empty list.
  if (!Array.isArray(memberships[actor])) return;

  if (restoredStudentLocation.current?.student === actor) return;

  const allowedPages = [
    HOME,
    CLASSES,
    CLASS_DETAIL,
    ARCHIVED_CLASSES,
    TASKS,
    PROFILE,
  ];

  let saved = null;

  try {
    saved = JSON.parse(
      sessionStorage.getItem("paez-student-location") || "null"
    );
  } catch (error) {
    console.error("Could not read the saved student page:", error);
  }

  let target = allowedPages.includes(page) ? page : HOME;
  let classIndex = -1;

  if (page === HOME &&
      saved?.student === actor &&
      allowedPages.includes(saved.page)) {
    target = saved.page;

    if (typeof saved.classId === "string") {
      classIndex = catalog.findIndex(
        entry => entry?.[5]?.id === saved.classId
      );

      if (!memberships[actor].includes(classIndex)) {
        classIndex = -1;
      }
    }

    if (target === CLASS_DETAIL && classIndex === -1) {
      target = CLASSES;
    }
  } else if (target === CLASS_DETAIL) {
    classIndex = activeStudentClass;

    if (!memberships[actor].includes(classIndex) ||
        !catalog[classIndex]?.[5]?.id) {
      classIndex = -1;
      target = CLASSES;
    }
  }

  restoredStudentLocation.current = {
    student: actor,
    page: target,
    classId: target === CLASS_DETAIL
      ? catalog[classIndex]?.[5]?.id || null
      : null,
    pending: true,
  };

  if (classIndex !== -1) setActiveStudentClass(classIndex);
  if (page !== target) setPage(target);
}, [
  demo,
  role,
  actor,
  memberships,
  catalog,
  page,
  activeStudentClass,
]);

React.useEffect(() => {
  if (demo || role !== "Student" || !actor) return;

  const restored = restoredStudentLocation.current;

  if (!restored || restored.student !== actor) return;

  const allowedPages = [
    HOME,
    CLASSES,
    CLASS_DETAIL,
    ARCHIVED_CLASSES,
    TASKS,
    PROFILE,
  ];

  if (!allowedPages.includes(page)) return;

  const classId = page === CLASS_DETAIL
    ? catalog[activeStudentClass]?.[5]?.id || null
    : null;

  // Prevent the initial Home render from overwriting the saved location.
  if (restored.pending) {
    if (page !== restored.page || classId !== restored.classId) return;
    restored.pending = false;
  }

  if (page === CLASS_DETAIL &&
      (!classId || !memberships[actor]?.includes(activeStudentClass))) {
    return;
  }

  try {
    sessionStorage.setItem(
      "paez-student-location",
      JSON.stringify({
        student: actor,
        page,
        classId,
      })
    );
  } catch (error) {
    console.error("Could not remember the student page:", error);
  }
}, [
  demo,
  role,
  actor,
  page,
  activeStudentClass,
  catalog,
  memberships,
]);
  React.useEffect(()=>{
    if(page===CLASS_DETAIL && showClassModules){
      document.getElementById("class-study-modules")?.focus();
      setShowClassModules(false);
    }
  },[page,showClassModules]);
  async function openStudentMaterial(item) {
  try {
    const files = await Promise.all(
      item.files.map(async file => {
        // Demo files are already available in the browser.
        if (file instanceof Blob) return file;

        const response = await fetch(
          "/api/modules/file?file_id=" + encodeURIComponent(file.id),
          { cache: "no-store" }
        );

        if (!response.ok) {
          throw new Error("Could not open the PDF.");
        }

        const blob = await response.blob();

        if (blob.type !== "application/pdf") {
          throw new Error("The server did not return a PDF.");
        }

        return new File([blob], file.name, {
          type: "application/pdf",
        });
      })
    );

    setStudentMaterial({ ...item, files });
    setUtility("study-material");
  } catch (error) {
    setNotice("Could not open the PDF. Please try again.");
  }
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
        <AdminButton tone="primary student-open-class" onClick={()=>viewClass(index)}>Open class <span aria-hidden="true">›</span></AdminButton>
        <SuperadminActions className="student-class-actions" label={"Options for "+entry[1]}
          actions={["Open class",muteAction,...(canRestore || activeClasses.includes(index) ? [archiveAction] : [])]}
          onSelect={label=>{
            if(label==="Open class")viewClass(index);
            else if(label===muteAction)toggleStudentClass(setStudentMuted,index,isMuted);
            else if(canRestore)toggleStudentClass(setStudentArchived,index,true);
            else {setClassToArchive(index);setModal("archive-class");}
          }}/>
      </div>
    </div>;
  })}</div> : <EmptyState kind={empty}/>;
  const currentEntry=catalog[currentClass];
  const homeHero=<StudentHero
    label={currentEntry ? [currentEntry[2],currentEntry[5].grade].filter(Boolean).join(" · ") : "My learning"}
    title={availableExam?.title || "Your classroom dashboard"}
    description={availableExam ? classTitle(catalog[availableExam.subject]) : currentEntry ? "Find your class materials and available assessments." : "Join a class to see its study materials and assessments."}
    action={availableExam ? ()=>openAssessment(availableExam) : ()=>navigate(currentEntry ? TASKS : CLASSES)}
    actionLabel={availableExam ? "Continue to exam" : currentEntry ? "View assessments" : "Join a class"}/>;
  const currentClassCard=currentEntry ? <div className="student-current-class">
    <StudentClassIdentity entry={currentEntry}/>
    <AdminButton tone="primary student-open-class" onClick={()=>viewClass(currentClass)}>Open class <span aria-hidden="true">›</span></AdminButton>
  </div> : <EmptyState kind="current"/>;
  const homeModules=<StudentMaterials catalog={catalog} materials={visibleMaterials.filter(item=>activeClasses.includes(item.subject))}
    onOpen={openStudentMaterial}/>;
  const latestResult=latestAssessment ? <button type="button" className="student-result-row" onClick={()=>openAssessment(latestAssessment)}>
    <span><strong>{latestAssessment.title}</strong><small>{classTitle(catalog[latestAssessment.subject])}</small></span>
    {scoreReleaseTime(latestAssessment,submissions[latestAssessment.id])<=clock ?
      <span><strong>{submissions[latestAssessment.id].score} / {submissions[latestAssessment.id].total}</strong><small>View score ›</small></span> :
      <span><small>Score pending ›</small></span>}
  </button> : <EmptyState kind="results"/>;
  const classWork=selectedClass ? <StudentSchoolwork {...workProps} classes={[activeStudentClass]}/> : null;
  const classHero=selectedClass ? <StudentHero label={archivedClasses.includes(activeStudentClass) ? "Archived class" : "Class overview"}
    title={selectedClass[1]} description={[selectedClass[5].description,[selectedClass[2],selectedClass[5].faculty].filter(Boolean).join(" · ")].filter(Boolean).join(" — ")}
    action={()=>navigate(archivedClasses.includes(activeStudentClass) ? ARCHIVED_CLASSES : CLASSES)} actionLabel="All subjects"/> :
    <StudentHero label="Classes" title="Class unavailable" action={()=>navigate(CLASSES)} actionLabel="All subjects"/>;
  const taskBoard=<StudentSchoolwork {...workProps} classes={enrolledClasses} reading={false}/>;
  const profileDetails=<PortalDetails compact rows={[
    ...(studentAccount?.profile ? [["First name",studentAccount.profile.first],["Middle initial",studentAccount.profile.middle],
      ["Last name",studentAccount.profile.last],["Suffix",studentAccount.profile.suffix],["Gender",studentAccount.profile.sex],
      ["Date of birth",studentAccount.profile.birthdate]] : []),
    ["Email address",studentAccount?.email],["Grade level",studentAccount?.academic?.grade],
    ["Strand",normalizeStrand(studentAccount?.academic?.strand)],["Section",studentAccount?.academic?.section],["Account role","Student"],
        ["Section verification", studentAccount?.academic?.status_label],
    ["Class Adviser", studentAccount?.academic?.adviser_name],
    ["Section status update", sectionStatusError || null],
    ["Account status",demo ? "Demo workspace" : signedInAccount ? "Active" : null],["System UUID",signedInAccount?.user_uuid]
  ].filter(([,value])=>value)}/>;
  const visibleClassUpdates=enrolledClasses.filter(index=>!mutedForStudent.includes(index));
  const ownRequests=exemptionRequests.filter(item=>item.studentKey===studentKey && enrolledClasses.includes(item.subject));
  React.useEffect(() => {
if (
  demo ||
  !["Student", "Admin"].includes(role) ||
  !actor ||
  !catalog.length
) {
    return;
  }

  let active = true;
  let loading = false;

  async function loadExemptionRequests() {
    if (loading) return;
    loading = true;

    try {
      const response = await fetch(
        "/api/assessments/exemption-requests",
        { cache: "no-store" }
      );

      const data = await response.json();

      if (!response.ok || !Array.isArray(data.requests)) {
        throw new Error(
          data.error || "Could not load exemption requests."
        );
      }

      if (!active) return;

      const requests = data.requests.map(item => {
        const subject = catalog.findIndex(
          entry => entry?.[5]?.id === item.class_id
        );

        const academic = catalog[subject]?.[5];

        return {
          id: item.id,
          assessmentId: item.assessment_id,
          assessmentTitle: item.assessment_title,
          classId: item.class_id,
          subject,
          studentKey: item.student_email,
          studentName: [
            item.first_name,
            item.last_name,
          ].filter(Boolean).join(" "),
          reason: item.reason,
          status: item.status,
          time: Date.parse(
            item.requested_at.replace(" ", "T") + "+08:00"
          ),
          approvedAt:
            item.status === "Approved" && item.reviewed_at
              ? Date.parse(
                  item.reviewed_at.replace(" ", "T") + "+08:00"
                )
              : null,
                      tokenCode: item.token_code || "",
          reviewNote: item.review_note,
          tokenStartsAt: item.token_starts_at
  ? Date.parse(item.token_starts_at.replace(" ", "T") + "+08:00")
  : null,
tokenExpiresAt: item.token_expires_at
  ? Date.parse(item.token_expires_at.replace(" ", "T") + "+08:00")
  : null,
tokenUsedAt: item.token_used_at,
tokenRevokedAt: item.token_revoked_at,
          supportingFileName: item.supporting_file_name,
          academic: {
            grade: academic?.grade || "",
            strand: academic?.strand || "",
            section: item.section,
          },
        };
      }).filter(item => item.subject !== -1);

      setExemptionRequests(requests);
    } catch (error) {
      console.error("Could not load exemption requests:", error);
    } finally {
      loading = false;
    }
  }

  loadExemptionRequests();
  const timer = setInterval(loadExemptionRequests, 10000);

  return () => {
    active = false;
    clearInterval(timer);
  };
}, [demo, role, actor, catalog]);
  const missingStudentDetails = studentAccount
    ? [
        !studentAccount.emailVerified && "email verification",
        !String(studentAccount.academic?.grade || "").trim()
          && "grade level",
        !String(studentAccount.academic?.strand || "").trim()
          && "strand",
        !String(studentAccount.academic?.section || "").trim()
          && "section",
                  !demo &&
          studentAccount.academic?.can_join_classes !== true &&
          "adviser section verification",
      ].filter(Boolean)
    : [];

  const studentSetupComplete =
    Boolean(studentAccount) && missingStudentDetails.length === 0;
      const studentSectionMembership = !demo
    ? studentAccount?.academic
    : null;
  const updates=notificationDetails([
    ...(studentSectionMembership?.section_id ? [{
      id: "section-verification-" +
        studentSectionMembership.section_id + "-" +
        studentSectionMembership.membership_version + "-" +
        studentSectionMembership.verification_status + "-" +
        Boolean(studentSectionMembership.section_available),

      category: "Section verification",

      title: studentSectionMembership.can_join_classes
        ? "You are a Verified Section Student"
        : studentSectionMembership.section_available === false
          ? "Your official section needs attention"
          : "Section verification pending",

      detail: studentSectionMembership.can_join_classes
        ? "Your Class Adviser approved your membership in " +
          studentSectionMembership.section +
          ". You can now join matching classes."
        : studentSectionMembership.section_available === false
          ? "Your official section is unavailable. Contact your school administrator."
          : "Follow up with " +
            (studentSectionMembership.adviser_name || "your Class Adviser") +
            " to verify your membership in " +
            studentSectionMembership.section + ".",

      label: "View section details",
      requiresCompletion: !studentSectionMembership.can_join_classes,
      completed: Boolean(studentSectionMembership.can_join_classes),

      when: studentSectionMembership.verified_at
        ? Date.parse(
            studentSectionMembership.verified_at.replace(" ", "T") +
            "+08:00"
          )
        : studentSectionMembership.requested_at
          ? Date.parse(
              studentSectionMembership.requested_at.replace(" ", "T") +
              "+08:00"
            )
          : 0,

      open: () => setUtility("Academic Details"),
    }] : []),

    ...(studentAccount ? [{
      id: "student-onboarding",
      category: "Account setup",
      title: studentSetupComplete
        ? `Welcome, ${studentAccount.profile?.first || "student"}! Your setup is complete.`
        : `Welcome, ${studentAccount.profile?.first || "student"}! Complete your personal details.`,
      detail: studentSetupComplete
        ? "Your email verification, grade level, strand, and section are complete."
        : `Please complete: ${missingStudentDetails.join(", ")}. This reminder stays unread until everything is complete.`,
      label: studentSetupComplete
        ? "View profile"
        : !studentAccount.emailVerified
          ? "Verify email"
          : "Complete academic details",
      when: studentAccount.createdAt || 0,
      requiresCompletion: true,
      completed: studentSetupComplete,
      open: () => {
        if (studentSetupComplete) {
          navigate(PROFILE);
        } else {
          setUtility(
            !studentAccount.emailVerified
              ? "Email Verification"
              : "Academic Details"
          );
        }
      },
    }] : []),
    ...visibleMaterials.filter(item=>!mutedForStudent.includes(item.subject)).map(item=>({
      id:JSON.stringify(["material",item.subject,item.title,item.postedAt]),category:"Study modules",title:"New module: "+item.title,
      detail:(catalog[item.subject][5].faculty || "Your teacher")+" · "+classTitle(catalog[item.subject])+" · "+item.files.length+" "+(item.files.length===1 ? "PDF" : "PDFs"),
      label:"Open study modules",when:item.postedAt,open:()=>viewClass(item.subject,true)
    })),
    ...classAssessments.filter(item=>visibleClassUpdates.includes(item.subject)).flatMap(item=>{
      const result=submissions[item.id];
      const release=scoreReleaseTime(item,result);
      const start=scheduleTime(item.start);
      const when=item.publishedAt || start;
      const subject=classTitle(catalog[item.subject]);
      const faculty=catalog[item.subject][5].faculty || "Your teacher";
      const lock=studentLocks[item.id];
      const unlocks=lock ? [...lock.history,lock].filter(event=>event.unlockedAt) : [];
      return [
        ...(when<=clock ? [{id:"posted-"+item.id,category:"Assessments",title:"Assessment posted: "+item.title,
          detail:faculty+" · "+subject+" · "+item.type+" · "+(item.asynchronous ? item.minutes+" min" : "Class session")+
            " · Closes "+timestamp(assessmentClosing(item))+" PHT",label:"View assessment",when,open:()=>openAssessment(item)}] : []),
        ...(start<=clock && start>when && start<assessmentClosing(item) ? [{id:"opened-"+item.id,category:"Assessments",title:"Assessment opened: "+item.title,
          detail:faculty+" · "+subject+" · "+item.type+" · "+(item.asynchronous ? item.minutes+" min" : "Class session")+
            " · Closes "+timestamp(assessmentClosing(item))+" PHT",label:"View assessment",when:start,open:()=>openAssessment(item)}] : []),
        ...(release<=clock ? [{id:"score-"+item.id,category:"Results",title:"Score released: "+item.title,
          detail:subject+" · "+result.score+" / "+result.total+" points",label:"View score",when:release,open:()=>openAssessment(item)}] : []),
        ...unlocks.map(event=>({id:"unlocked-"+item.id+"-"+event.unlockedAt,category:"Assessment access",title:"Assessment unlocked: "+item.title,
          detail:(event.unlockedBy || faculty)+" · "+subject,
          label:result ? "View submission" : "Resume assessment",when:event.unlockedAt,open:()=>openAssessment(item)}))
      ];
    }),
        ...(!demo
      ? ownRequests
          .filter(request =>
            request.status === "Approved" &&
            request.approvedAt
          )
          .map(request => {
            const item = classAssessments.find(
              assessment =>
                assessment.id === request.assessmentId
            );

            const tokenAvailable = Boolean(
              request.tokenCode &&
              !request.tokenUsedAt &&
              !request.tokenRevokedAt &&
              request.tokenExpiresAt > clock
            );

            const accessStatus = request.tokenUsedAt
              ? "This token has already been used."
              : request.tokenRevokedAt
                ? "This token has been revoked."
                : request.tokenExpiresAt <= clock
                  ? "The make-up access window has ended."
                  : !request.tokenCode
                    ? "Ask your teacher to reissue the exemption token."
                    : "";

            return {
              id: "exemption-approved-" +
                request.id + "-" + request.approvedAt,
              category: "Assessment access",
              title: "Exemption request approved: " +
                (
                  request.assessmentTitle ||
                  item?.title ||
                  "Assessment"
                ),
              detail:
                "Your teacher approved your request. " +
                classTitle(catalog[request.subject]) + ". " +
                (
                  tokenAvailable
                    ? "Exemption token: " +
                      request.tokenCode + ". "
                    : ""
                ) +
                (
                  request.tokenStartsAt &&
                  request.tokenExpiresAt
                    ? "Valid " +
                      timestamp(request.tokenStartsAt) +
                      " - " +
                      timestamp(request.tokenExpiresAt) +
                      " PHT. "
                    : ""
                ) +
                accessStatus,
              label: item
                ? (
                    tokenAvailable
                      ? "Open assessment with token"
                      : "View assessment"
                  )
                : "View assessments",
              when: request.approvedAt,
              open: () => item
                ? openAssessment(
                    item,
                    tokenAvailable ? request.tokenCode : ""
                  )
                : navigate(TASKS),
            };
          })
      : []),
    ...Object.entries(accessCodes).flatMap(([code,access])=>{
      const item=classAssessments.find(item=>item.id===access.assessmentId);
      if(access.kind!=="makeup" || !access.sentAt || access.studentKey!==studentKey || !item)return [];
      const entry=catalog[access.subject];
      return [{id:"token-"+code+"-"+access.sentAt,category:"Assessment access",title:"Exemption token issued: "+item.title,
        detail:(entry[5].faculty || "Your teacher")+" · "+classTitle(entry)+" · "+timestamp(access.start)+" – "+timestamp(access.end)+" PHT",
        label:"Open assessment with token",when:access.sentAt,open:()=>openAssessment(item,code)}];
    }),
    ...visibleClassUpdates.flatMap(index=>{
      const entry=catalog[index];
      const {archivedAt,archivedBy}=entry[5];
      return archivedAt ? [{id:"archived-"+index+"-"+archivedAt,category:"Classes",title:"Class archived: "+classTitle(entry),
        detail:(archivedBy || "School administration")+" · Read-only",label:"Open class",when:archivedAt,open:()=>viewClass(index)}] : [];
    })
  ]);
 const notifications = useNotificationFeed(
  updates.slice().sort((a, b) =>
    Number(b.id === "student-onboarding") -
    Number(a.id === "student-onboarding")
  ),
  demo ? "demo" : actor,
  undefined,
  !demo && role === "Student" && Boolean(actor),
  message => setNotice(message)
);
  const exemptionOptions=classAssessments.filter(item=>classLifecycle(catalog[item.subject],clock)==="Active" && !submissions[item.id]);
  const context={page,action,openNotifications:()=>navigate(page==="264:1612" ? prior : "264:1612"),
    role,signIn,signupDetails,completeSignup,studentAccount,demo,filter,setFilter,notifications,catalog,requestExemption,
    exemptionOptions,
    exemptionRequests:ownRequests.map(item=>({...item,classLabel:classTitle(catalog[item.subject]),
    assessmentTitle:item.assessmentTitle || assessments.find(assessment=>assessment.id===item.assessmentId)?.title || "Assessment"})),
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
    setSync(previous=>({...previous,pending:0,failed:0,lastSyncedAt,batch,storage:{recordsBytes},
      runs:[{time:lastSyncedAt.getTime(),by:staffAccounts[actor]?.name || staffSession || "System",
        hub:(demo ? demoHub : previous.hub)?.name || "Local preview",count:previous.pending,failed:batch.failed},...(previous.runs || [])]}));
    setLogs(items=>items.map(item=>({...item,synced:true})));
    setResults(items=>Object.fromEntries(Object.entries(items).map(([student,entries])=>[student,Object.fromEntries(Object.entries(entries).map(([id,item])=>[id,{...item,synced:true}]))])));
    setStaffAccounts(items=>Object.fromEntries(Object.entries(items).map(([email,item])=>[email,item.is_synced===0 ? {...item,is_synced:1} : item])));
  }
  function previewBackup(kind) {
    setBackupSnapshots(items=>({...items,[kind]:{time:Date.now(),count:Object.keys(staffAccounts).length+assessments.length+logs.length+reports.length+Object.values(results).reduce((total,items)=>total+Object.keys(items).length,0)}}));
    log("Requested preview backup",kind);
  }
  async function signOut() {
  if (!demo) {
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });

      if (!response.ok) {
        throw new Error("Logout failed");
      }
    } catch {
      setConfirmSignOut(false);
      setNotice("Could not sign out. Check that the PHP server is running.");
      return;
    }
  }
    setConfirmSignOut(false);
try {
  restoredStudentLocation.current = null;
  sessionStorage.removeItem("paez-student-location");
  sessionStorage.removeItem("paez-admin-location");
  sessionStorage.removeItem("paez-active-assessment");
  sessionStorage.removeItem("paez-assessment-result");
} catch (error) {
  console.error("Could not clear the saved session:", error);
}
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
    setRole("Student");
    navigate(START);
  }
  const studentPortal = <State.Provider value={context}>
    <div className={`portal-shell ${layout}`}>
      {isWorkspace && <DesktopRail page={page} navigate={navigate} onRequestLogout={requestSignOut}/>}
      <main className={`portal-screen ${layout}`} data-screen={page} data-access-role={role.toLowerCase()}>
        {page===STAFF_SETUP ? <StaffInviteSetup invitations={staffInvitations} onAccept={acceptStaffInvite} onBack={()=>navigate(START)}/> :
          <Screen key={page===START ? role : page}/>}
        {isAccountAccess && <DesktopBrand role={page===START ? role : page===STAFF_SETUP ? "Staff" : "Student"}
          carousel={page!==ACCOUNT_CREATED}/>}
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
      {Overlay && (modal==="264:624" ? <Overlay key={modal}/> : <div className="portal-overlay"><Overlay key={modal}/></div>)}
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
    </dialog>
  </State.Provider>;

  const showExamAttempt=utility==="assessment" && attempt;
  const accessedAssessment=classAssessments.find(item=>item.id===assessmentAccess?.id);
  const showExamAccess=utility==="assessment-access" && accessedAssessment;
  const assessmentResult=accessedAssessment && submissions[accessedAssessment.id];
  React.useEffect(() => {
  if (
    demo ||
    role !== "Student" ||
    !actor ||
    !showExamAccess ||
    !accessedAssessment?.serverAssessment ||
    !assessmentResult
  ) {
    return;
  }

  let active = true;
  let loading = false;
  const assessmentId = accessedAssessment.id;

  async function refreshResult() {
    if (loading) return;
    loading = true;

    try {
      const response = await fetch(
        "/api/assessments/result?assessment_id=" +
          encodeURIComponent(assessmentId),
        { cache: "no-store" }
      );

      const data = await response.json();

      if (!response.ok || !data.result) {
        throw new Error(data.error || "Could not update the result.");
      }

      if (!active) return;

      const result = data.result;

      setResults(previous => ({
        ...previous,
        [actor]: {
          ...previous[actor],
          [assessmentId]: {
            ...previous[actor]?.[assessmentId],
            score: result.score,
            total: result.total_points,
            correctCount: result.correct_count,
            scoreReleased: result.score_released,
            submittedAt: Date.parse(
              result.submitted_at.replace(" ", "T") + "+08:00"
            ),
          },
        },
      }));
    } catch (error) {
      console.error("Could not update the assessment result:", error);
    } finally {
      loading = false;
    }
  }

  refreshResult();
  const timer = setInterval(refreshResult, 10000);

  return () => {
    active = false;
    clearInterval(timer);
  };
}, [
  demo,
  role,
  actor,
  utility,
  accessedAssessment?.id,
  accessedAssessment?.serverAssessment,
  Boolean(assessmentResult),
]); 
  const assessmentUnavailable=showExamAccess && classLifecycle(catalog[accessedAssessment.subject],clock)!=="Active";
  const assessmentDetails=showExamAccess && !assessmentResult &&
    <AssessmentAccess key={accessedAssessment.id+assessmentAccess.token} item={accessedAssessment}
      samplePin={demo && accessedAssessment.id===demoExamId ? demoPin : undefined} token={assessmentAccess.token}
      unavailable={assessmentUnavailable} clock={clock} lock={studentLocks[accessedAssessment.id]}
      onStart={(code,kind)=>startAssessment(accessedAssessment,code,kind)} onClose={()=>setUtility(null)}/>;
  function leaveExam(target) {
    if(showExamAttempt) {
      setNotice("Submit the assessment before leaving this page.");
      return;
    }
    try {
  sessionStorage.removeItem("paez-assessment-result");
} catch (error) {
  console.error("Could not clear the result screen.", error);
}
    setUtility(null);
    navigate(target);
  }
  const examPortal=(showExamAttempt || showExamAccess) && <div className="portal-shell portal-workspace">
    <DesktopRail mobile page={TASKS} navigate={leaveExam} onRequestLogout={()=>showExamAttempt ? setNotice("Submit the assessment before signing out.") : requestSignOut()}/>
    <main className="portal-screen portal-workspace student-exam-page">
      <WorkspaceHeader portal="Student Portal" title="Assessments" unread={notifications.unread}
        onOpen={()=>leaveExam("264:1612")} onHome={()=>leaveExam(HOME)}/>
      {showExamAttempt ? <AssessmentAttempt key={attempt.id} assessment={attempt} subject={classTitle(catalog[attempt.subject])}
          onComplete={finishAssessment} onLock={lockAssessment} onVisibilityChange={recordTabVisibility}/> :
       assessmentResult ? <>
  <ExamResult
    assessment={accessedAssessment}
    result={assessmentResult}
    subject={classTitle(catalog[accessedAssessment.subject])}
    released={scoreReleaseTime(accessedAssessment,assessmentResult)<=clock}
    student={studentAccount?.name || (demo ? demoStudent.name : actor)}
    faculty={catalog[accessedAssessment.subject]?.[5]?.faculty}
    onTasks={()=>leaveExam(TASKS)}
    onHome={()=>leaveExam(HOME)}
  />

  {accessedAssessment.serverAssessment && <ExamCard>
    <h2>Answer recovery</h2>
    <StudentAnswerRecovery item={accessedAssessment}/>
  </ExamCard>}
</> :
        <ExamPage step={0} backLabel="Back to Tasks" onBack={()=>leaveExam(TASKS)}>
          <ExamCard><p className="screen-264-1139-p-7">{classTitle(catalog[accessedAssessment.subject])}</p>
            <h2 className="screen-264-1139-p-12">{accessedAssessment.title}</h2>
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
      issue={()=>setUtility("issue")} log={log} issueCode={issueCode} sendExemptionToken={sendExemptionToken}
      exemptionRequests={exemptionRequests} setExemptionRequests={setExemptionRequests} reports={reports} attemptLocks={attemptLocks} unlockAssessment={unlockAssessment}
      tabActivity={tabActivity} reviewTabEvent={reviewTabEvent}
      notificationHistory={staffNotificationHistory}
      account={signedInAccount} email={actor} verifyActor={verifyActor} updateAccount={updateAccount}/> :
      staffSession==="Superadmin" ? <SuperadminPortal hub={demo ? demoHub : sync.hub} sync={sync} syncHistory={syncHistory} onSyncPending={syncPendingRecords}
        onCreateInvite={createStaffInvite} onRequestLogout={requestSignOut}
        notificationHistory={staffNotificationHistory}
        governance={{demo,supportState,catalog,setCatalog,memberships,accounts:staffAccounts,setAccounts:setStaffAccounts,reports,setReports,logs,log,clock,actor,verifyActor,updateAccount,materials,backupSnapshots,previewBackup}}/> :
      examPortal || studentPortal}
    <dialog className={`admin-dialog spec-utility${utility==="issue" ? " report-dialog" : ""}`} ref={utilityDialog}
      aria-labelledby={utility==="issue" ? "issue-title" : undefined}
      aria-label={utility==="study-material" ? "Study module" : utility || undefined} onCancel={()=>setUtility(null)}>
      {[...accountSettings,...studentSettings].some(([kind])=>kind===utility) && <section className="spec-form">
        <h2>{utility}</h2>
<AccountSettings
  key={utility}
  kind={utility}
  account={signedInAccount}
  email={actor}
  verify={verifyActor}
  onSave={async changes => {
    await updateAccount(changes, utility);
    setUtility(null);
    setNotice("Account settings updated.");
  }}
  onClose={() => setUtility(null)}
/>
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
