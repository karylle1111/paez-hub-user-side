const State = React.createContext(null);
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
const signInEmailPattern = /^[a-z0-9_+%-]+(?:\.[a-z0-9_+%-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i;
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

function Field({ name, children, className, id, isClassCode, signup }) {
  const sample = contentText(children);
  const isPassword = name === "Password Input" || /•/.test(sample);
  const question = ["264:190","264:209","264:228"].indexOf(id) + 1;
  const answer = ["264:203","264:222","264:241"].indexOf(id) + 1;
  const common = {
    className:"field-control",
    "aria-label": question ? "Security question " + question : answer ? "Answer to security question " + answer : id==="264:179" ? "Password" : isClassCode ? "Class code" : isPassword ? "Password or security answer" : sample || "Input",
    required: signup && id!=="264:146"
  };
  const inputValidation = signup ? {minLength:id==="264:179" ? 8 : undefined, pattern:common.required ? ".*\\S.*" : undefined} : {};
  return <div className={className+" field-frame"} data-node-id={id}>
    {name === "Dropdown" ? <select {...common} defaultValue="">
      <option value="" disabled>{sample || "Select a security question"}</option>
      <option>What was your childhood nickname?</option>
      <option>What was the name of your first school?</option>
      <option>What is a place you remember visiting?</option>
    </select> : <input {...common} {...inputValidation} type={isPassword ? "password" : "text"} placeholder={isClassCode ? "Enter class code" : isPassword && /•/.test(sample) ? "Enter a value" : sample}/>}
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
    return <Field id={id} name={name} className={props.className} signup={page===SIGNUP} isClassCode={id==="264:430"||id==="264:1980"}>{slots}</Field>;
  }
  if(name==="Checkbox") return <input type="checkbox" id={page===SIGNUP ? "signup-terms" : undefined} required={page===SIGNUP} aria-label={page===START?"Remember me":"Accept terms"} className="portal-checkbox" data-node-id={id}/>;
  if(id==="264:130") props={...props,onSubmit:event=>{event.preventDefault();state.completeSignup(event.currentTarget);}};
  if(id==="264:253") return React.createElement(tag,{...props,type:"submit"},...slots);
  if(page===ACCOUNT_CREATED) {
    if(id==="264:1300") slots=state.signupDetails?.name || slots;
    if(id==="264:1303") slots=state.signupDetails?.number || slots;
    if(id==="264:1306") slots=state.signupDetails?.username || slots;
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
  if(page==="264:1612"){
    if(id==="264:1650"&&(cleared||(filter==="unread"&&!unread))) return <div className="notification-empty">No {filter==="unread"?"unread ":""}notifications</div>;
    if(id==="264:1700"&&(cleared||filter==="unread")) return null;
    if(id==="264:1646"||id==="264:1653") slots=id==="264:1646"?String(unread):unread+" unread";
    if(id==="264:1638"&&!unread) slots=cleared?"New updates from your class will appear here.":"You have no unread notifications.";
    if(name==="Unread indicator"&&!unread) return null;
    if(id==="264:1648"||id==="264:1649") props={...props,disabled:cleared};
    if((id==="264:1642"&&filter==="all")||(id==="264:1644"&&filter==="unread")) props={...props,className:props.className+" notification-filter-active","aria-pressed":true};
  }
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
      <button type="button" onClick={onCancel}>Cancel</button>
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
  const [busy,setBusy] = React.useState(false);

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    if (!invite) {
      const invitation = invitations[code.trim().toUpperCase()];
      if (!invitation) return setError("Enter a valid, unused staff invite code.");
      setError("");
      setInvite(invitation);
      return;
    }
    const name = fields.get("name").trim();
    const password = fields.get("password");
    if (!/^[\p{L}\p{M}][\p{L}\p{M} .'’\-]*$/u.test(name)) return setError("Enter your name using letters, spaces, apostrophes, or hyphens.");
    if (password.length < 8 || !password.trim()) return setError("Use at least 8 characters for your password.");
    if (password!==fields.get("confirm")) return setError("The passwords must match.");
    setBusy(true);
    setError("");
    try {
      const problem = await onAccept(code.trim().toUpperCase(), name, password);
      if (problem) setError(problem);
    } catch {
      setError("Account setup is unavailable in this preview. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return <section className="staff-setup">
    <p className="staff-setup-label">STAFF ACCESS</p>
    <h1>{invite ? `Set up your ${invite.role} account` : "Accept a staff invite"}</h1>
    <p>{invite ? "Your invite assigns your role and workspace." : "Enter the code shared by your Superadmin."}</p>
    <form onSubmit={submit} key={invite ? "account" : "code"}>
      {invite ? <>
        <dl className="staff-invite-summary"><dt>Email</dt><dd>{invite.email}</dd><dt>Role</dt><dd>{invite.role}</dd>
          <dt>Workspace</dt><dd>PAEZ Hub</dd></dl>
        <label>Full name<input name="name" autoComplete="name" maxLength={100} required/></label>
        <label>Password<input name="password" type="password" autoComplete="new-password" minLength={8} required/></label>
        <label>Confirm password<input name="confirm" type="password" autoComplete="new-password" required/></label>
      </> : <label>Invite code<input name="invite" value={code} onChange={event=>{setCode(event.target.value);setError("");}}
        autoCapitalize="characters" spellCheck={false} required/></label>}
      {error && <p className="staff-invite-error" role="alert">{error}</p>}
      <button className="staff-invite-primary" type="submit" disabled={busy}>{invite ? "Create account" : "Continue"}</button>
      <button className="access-role-switch" type="button" disabled={busy} onClick={onBack}>Back to sign-in</button>
    </form>
  </section>;
}

function Shell() {
  const [page,setPage]=React.useState(START);
  const [role,setRole]=React.useState("Student");
  const [staffSession,setStaffSession]=React.useState(null);
  const [staffInvitations,setStaffInvitations]=React.useState({});
  const [staffAccounts,setStaffAccounts]=React.useState({});
  const [signupDetails,setSignupDetails]=React.useState(null);
  const [sync,setSync]=React.useState({pending:3,failed:1,assignment:null,lastSyncedAt:null});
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
    if (role==="Student") return navigate(HOME);
    const account = staffAccounts[username.toLowerCase()];
    if (!account || account.role!==role || await staffPasswordDigest(password, account.salt)!==account.passwordDigest) {
      return "The email or password doesn’t match an account for this portal.";
    }
    openStaffWorkspace();
  }

  function createStaffInvite(role,email) {
    if (staffSession!=="Superadmin" || !["Admin","Superadmin"].includes(role)) return null;
    if (Object.hasOwn(staffAccounts,email)) return null;
    const code = "PAEZ-" + crypto.randomUUID().replaceAll("-","").slice(0,16).toUpperCase();
    setStaffInvitations(items=>({...items,[code]:{role,email}}));
    return code;
  }

  async function acceptStaffInvite(code,name,password) {
    const invite = staffInvitations[code];
    if (!invite || Object.hasOwn(staffAccounts,invite.email)) return "This invite is no longer available.";
    const salt = crypto.randomUUID();
    const passwordDigest = await staffPasswordDigest(password,salt);
    setStaffAccounts(accounts=>({...accounts,[invite.email]:{role:invite.role,name,salt,passwordDigest}}));
    setStaffInvitations(items=>Object.fromEntries(Object.entries(items).filter(([,item])=>item.email!==invite.email)));
    setRole(invite.role);
    navigate(START);
    setNotice("Staff account created. Sign in with your email and password.");
  }

  function action(id){
    if(id==="264:872"){requestSignOut();return;}
    if(modules.has(id)){setNotice("This study module file has yet to be added.");return;}
    if(id==="264:432"||id==="264:1982"){
      if(!document.querySelector('[aria-label="Class code"]')?.value.trim()){setNotice("Enter a class code first.");return;}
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
  function completeSignup(form) {
    const value=id=>form.querySelector(`[data-node-id="${id}"] input`).value.trim();
    setSignupDetails({
      name:["264:140","264:146","264:152"].map(value).filter(Boolean).join(" "),
      number:value("264:161"),
      username:value("264:170")
    });
    navigate(ACCOUNT_CREATED);
  }
  const context={page,action,role,signIn,signupDetails,completeSignup,openStaffWorkspace,openStaffInvite:()=>navigate(STAFF_SETUP),openStaffAccess:()=>setModal("staff"),goHome:()=>navigate(HOME),seconds,answer,flag,confirmed,examResult,cleared,unread,filter,worksheets,setWorksheets};
  function requestSignOut() {
    setConfirmSignOut(true);
  }
  function syncPendingRecords() {
    const lastSyncedAt = new Date();
    setSync(previous=>previous.pending ? {...previous,pending:0,lastSyncedAt} : previous);
  }
  function signOut() {
    setConfirmSignOut(false);
    setStaffSession(null);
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
      {modal==="clear"&&<ClearNotifications onCancel={()=>setModal(null)} onConfirm={()=>{setCleared(true);setUnread(0);setModal(null);}}/>}
      <input type="file" className="visually-hidden" ref={evidence} tabIndex={-1} accept=".pdf,.jpg,.jpeg,.png" onChange={e=>{const file=e.target.files[0];if(file)setNotice("Attachment selected: "+file.name);}}/>
    </dialog>
    {notice&&<div className="portal-status" role="status">{notice}</div>}
  </State.Provider>;

  return <>
    {staffSession==="Admin" ? <AdminPortal sync={sync} onSyncPending={syncPendingRecords} onRequestLogout={requestSignOut}/> :
      staffSession==="Superadmin" ? <SuperadminPortal sync={sync} setSync={setSync} onSyncPending={syncPendingRecords}
        onCreateInvite={createStaffInvite} onRequestLogout={requestSignOut}/> : studentPortal}
    <SignOutDialog open={confirmSignOut} onCancel={()=>setConfirmSignOut(false)} onConfirm={signOut}/>
  </>;
}

ReactDOM.createRoot(document.getElementById("root")).render(<Shell/>);
