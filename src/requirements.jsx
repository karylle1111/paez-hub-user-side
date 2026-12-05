const accountProfile = ({first,middle,last,suffix,sex,birthdate})=>({first:first.trim(),middle:middle.trim(),last:last.trim(),suffix:suffix.trim(),sex,birthdate});
const profileName = ({first,middle,last,suffix})=>[first,middle,last,suffix].map(value=>value.trim()).filter(Boolean).join(" ");
const schoolGrades = ["Grade 11","Grade 12"];
const schoolStrands = ["Academic","Technical-Professional"];
const normalizeStrand = value=>["ABM","STEM","HUMSS","GAS"].includes(value) ? "Academic" : value;
const sectionPattern = /^[\p{L}\p{N}][\p{L}\p{N} .-]{0,39}$/u;
const classSchedule = ({schedule,day,start,end})=>schedule || (day ? [{day,start,end}] : []);
const schoolDays = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
const makeupFileLimit = 3*1024*1024;
const studentSettings = [["Academic Details","Update your grade level, strand, and section"],["Email Verification","Verify your Gmail address"]];
const releaseLabels = {
  immediate:"Immediate release",
  afterClose:"Automatic after end time",
  scheduled:"Scheduled release after close",
  manual:"Manual release"
};
function scoreReleaseTime(assessment,result) {
  if(!result)return Infinity;
  const policy=assessment.scoreRelease;
  const release=policy==="manual" ? assessment.releasedAt ?? Infinity :
    policy==="scheduled" ? scheduleTime(assessment.releaseAt) :
    policy==="afterClose" ? assessmentClosing(assessment) : result.submittedAt;
  return Math.max(result.submittedAt,release);
}
function notificationDetails(entries) {
  return entries.sort((a,b)=>(b.when || 0)-(a.when || 0)).map(item=>({
    ...item,group:item.when ? postedDate(item.when) : "Updates",time:item.when ? timestamp(item.when)+" PHT" : ""
  }));
}
async function previewCode(kind,fields={}) {
  const response=await fetch("/api/preview/codes",{method:"POST",headers:{"Content-Type":"application/json"},
    body:JSON.stringify({kind,...fields})});
  if(!response.ok)throw new Error("Code generation is unavailable.");
  return (await response.json()).code;
}
const securityQuestions = [
  "What was the name of your childhood best friend?",
  "What is the nickname only your family uses for you?",
  "What was the first movie you remember watching in a cinema?",
  "What is the name of the street you lived on before Grade 6?",
  "What food did you dislike the most as a child?"
];
const passwordRules = [
  ["At least 8 characters", value=>value.length>=8],
  ["An uppercase letter", value=>/[A-Z]/.test(value)],
  ["A lowercase letter", value=>/[a-z]/.test(value)],
  ["A number", value=>/[0-9]/.test(value)],
  ["A special character", value=>/[^a-zA-Z0-9\s]/.test(value)]
];
const gmailPattern = /^[a-z0-9._%+\-]+@gmail\.com$/i;
const adminEmailPattern = /^[a-z0-9._%+\-]+@(?:deped\.gov\.ph|gmail\.com)$/i;
const acceptsEmail = (role,email)=>(role==="Admin" ? adminEmailPattern : gmailPattern).test(email);
const emailDomainMessage = role=>role==="Admin" ? "Enter an address ending in @deped.gov.ph or @gmail.com." : "Enter an address ending in @gmail.com.";
const emailLabel = role=>role==="Admin" ? "Email address" : "Gmail address";
const acceptsAccountEmail = (role,email,account)=>acceptsEmail(role,email) || (account?.role===role && adminEmailPattern.test(email));
const emptyCopy = {
  enrolled:["No classes enrolled yet","Enter a class join code from your teacher to get started."],
  current:["No active class session","Check your enrolled classes or enter a 4-digit session PIN when class begins."],
  tasks:["No assessments available right now","You are all caught up. Enjoy your break and check back when your teacher posts a new task."],
  reading:["No study modules uploaded yet","Learning materials and PDF handouts for this class will appear here once posted."],
  results:["No results yet","Your latest score will appear here after you submit an assessment."],
  archived:["No archived classes","Completed classes from previous semesters will be stored here automatically."],
  active:["No active classroom session","Generate a 4-digit access code or launch an assessment to start a live session."],
  monitor:["No live assessment","Published assessments appear here when their session starts."],
  classes:["No classes created yet","Click \"Create class\" - to set up a subject section and generate a join code for your students."],
  modules:["No learning modules uploaded","Upload PDF handouts or reviewers so students can view them offline during class."],
  assessments:["No assessments created yet","Create a quiz or examination to begin scheduling classroom or remote assessments."],
  roster:["No students enrolled yet","Share your class join code with your students so they can appear in this roster."],
  records:["No student records to display","Select a class and assessment above, or wait for students to submit their work."],
  audit:["No activity logs recorded","System actions from the Local Edge Hub and Cloud Portal will appear here automatically."],
  sync:["All records are up to date","There are currently no pending or failed records waiting to sync."],
  people:["No accounts in this view","Suspended accounts or users placed in the 30-day recovery archive will appear here."],
  lifecycle:["No archived or deleted classes","Classes older than 180 days or moved to the 30-day recovery bin will appear here."],
  support:["No submissions in this view","Bug reports and usability feedback submitted by students and faculty will appear here."]
};
function EmptyState({kind}) {
  const [title,description]=emptyCopy[kind];
  return <div className="portal-empty"><h3>{title}</h3><p>{description}</p></div>;
}
const personNamePattern = /^[A-Za-zÑñ][A-Za-zÑñ -]{0,98}$/;
const recoveryPattern = /^[A-Za-zÑñ][A-Za-zÑñ ]{0,98}$/;
const normalizeRecovery = value=>value.trim().toLowerCase();
const dayMs = 86400000;
const assessmentTypes = ["Formative Quiz","Summative Test","Long Quiz","Diagnostic Pre-Test","Quarter / Periodical Exam","Midterm Exam","Final Exam","Review / Practice Drill"];
const questionTypes = {"single":"Multiple choice","boolean":"True or false","text":"Fill in the blank","multiple":"Multiple response"};
const classTitle = entry=>entry ? entry.slice(1,3).join(" · ") : "";
const timestamp = value=>new Intl.DateTimeFormat("en-PH",{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Manila"}).format(new Date(value));
const scheduleTime = value=>Date.parse(value+"+08:00");
const manilaDateTime = (time=Date.now())=>new Date(time+8*3600000).toISOString().slice(0,16);
const todayInManila = ()=>manilaDateTime().slice(0,10);
const validWindow = (start,end)=>scheduleTime(start)>=scheduleTime(manilaDateTime()) && scheduleTime(end)>scheduleTime(start);
function classLifecycle(entry,now=Date.now()) {
  if(!entry)return "Unavailable";
  const details=entry[5];
  if(details.purged)return "Purged";
  if(details.deletedAt) return now-details.deletedAt>=30*dayMs ? "Purged" : "Deleted";
  if(details.archivedAt || now-details.createdAt>=180*dayMs) return "Archived";
  return "Active";
}
function MultiClassTarget({classes,values,onChange}) {
  return <div className="spec-form">
    {values.map((value,index)=><fieldset className="spec-form class-destination" key={index}>
      <legend>{index===0 ? "Class" : "Additional class "+index}</legend>
      <ClassTarget classes={classes} value={value} exclude={values.filter((_,i)=>i!==index)} onChange={next=>onChange(values.map((item,i)=>i===index ? next : item))}/>
      {index>0 && <AdminButton tone="plain" onClick={()=>onChange(values.filter((_,i)=>i!==index))}>Remove section</AdminButton>}
    </fieldset>)}
    <AdminButton tone="plain" disabled={values.some(value=>value==null) || classes.filter(entry=>classLifecycle(entry)==="Active").length<=values.length}
      onClick={()=>onChange([...values,null])}>+ Select other section</AdminButton>
  </div>;
}
function ClassTarget({classes,value,onChange,exclude=[]}) {
  const rows=classes.flatMap((entry,index)=>classLifecycle(entry)==="Active" && !exclude.includes(index) ?
    [{index,grade:entry[5].grade,strand:normalizeStrand(entry[5].strand),subject:entry[1],section:entry[2]}] : []);
  const selected=rows.find(row=>row.index===value);
  const fields=["grade","strand","section","subject"];
  return <div className="assessment-question-fields">{fields.map((field,index)=>{
    const previous=fields.slice(0,index);
    const options=rows.filter(row=>previous.every(key=>row[key]===selected?.[key]));
    return <AdminField key={field} label={["Grade level","Strand","Section","Subject"][index]}>
      <select required value={selected?.[field] ?? ""} onChange={event=>{
        const match=options.find(row=>row[field]===event.target.value);
        if(match)onChange(match.index);
      }}>
        <option value="" disabled>Select {field}</option>
        {(field==="grade" ? schoolGrades : field==="strand" ? schoolStrands : [...new Set(options.map(row=>row[field]))])
          .map(option=><option key={option} disabled={!options.some(row=>row[field]===option)}>{option}</option>)}
      </select>
    </AdminField>;
  })}</div>;
}
function ScheduleFields({start,end,onStart,onEnd,earliestStart=manilaDateTime()}) {
  return <><AdminField label="Start date and time (PHT)" name="start" type="datetime-local" min={earliestStart} required value={start} onChange={onStart}/>
    <AdminField label="End date and time (PHT)" name="end" type="datetime-local" min={manilaDateTime()} required value={end} onChange={onEnd}/></>;
}
function PasswordEye({visible}) {
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.5"/>{!visible && <path d="m4 3 16 18"/>}</svg>;
}
function PasswordField({label,...props}) {
  const [visible,setVisible]=React.useState(false);
  return <div className="spec-password"><AdminField label={label} {...props} type={visible ? "text" : "password"}/>
    <button type="button" aria-label={(visible ? "Hide " : "Show ")+label.toLowerCase()} aria-pressed={visible} onClick={()=>setVisible(!visible)}>
      <PasswordEye visible={visible}/>
    </button>
  </div>;
}
function PasswordChecklist({value}) {
  const complete=passwordRules.every(([,test])=>test(value));
  const [hidden,setHidden]=React.useState(false);
  React.useEffect(()=>{
    setHidden(false);
    if(complete){
      const timer=setTimeout(()=>setHidden(true),3000);
      return ()=>clearTimeout(timer);
    }
  },[complete]);
  if(hidden && complete)return null;
  return <ul className="password-checklist" aria-label="Password requirements">{passwordRules.map(([label,test])=>{
    const met=test(value);
    return <li key={label} data-met={met}><span className="password-requirement-icon" aria-hidden="true">{met ? "✓" : ""}</span>
      <span>{label}<span className="visually-hidden">{met ? " (met)" : " (not met)"}</span></span></li>;
  })}</ul>;
}
const signupNotice = [
  [false, "Effective Date: December 2026"],
  [false, "Platform: PAEZ Hub (Portable Assessment and Examination Zone)"],
  [false, "Institution: Timoteo Paez Integrated High School — Senior High School Department"],
  [true, "1. Acceptance of Terms and Scope of Service"],
  [false, "By signing in, registering an account, or accessing PAEZ Hub (Portable Assessment and Examination Zone), you agree to comply with these Terms and Conditions. PAEZ Hub is a hybrid educational assessment and learning platform operated for the Senior High School students and faculty of Timoteo Paez Integrated High School. The system operates in two environments: Mode A (Offline Classroom Edge Hub) via the local classroom server and Mode B (Online Cloud Portal) for remote assessments and record synchronization."],
  [true, "2. User Roles, Eligibility, and Account Security"],
  [false, "Authorized Roles: Access is strictly restricted to verified members of the school community under three roles: User (Student), Admin (Teacher), and Superadmin (School IT Personnel)."],
  [false, "Registration Accuracy: You agree to provide true, accurate, and complete registration details (including your Full Name, Username or Email, Grade Level, Strand, and Section). Teacher (Admin) accounts require a valid, single-use Authorization Code issued by School IT (Superadmin)."],
  [false, "Credential Confidentiality: You are solely responsible for safeguarding your password, active session PINs, and makeup exemption tokens. Sharing accounts, logging in on behalf of another student, or allowing unauthorized individuals to access your session is strictly prohibited."],
  [true, "3. Academic Integrity and Assessment Rules"],
  [false, "PAEZ Hub is designed to uphold fair and honest classroom testing. While using the platform, you agree not to:"],
  [false, "Share, distribute, or bypass the teacher-issued 4-digit Classroom PIN or makeup exemption tokens."],
  [false, "Switch browser tabs, open external applications, use unauthorized messaging tools, or capture screenshots during an active quiz or examination."],
  [false, "Attempt to inspect, alter, inject, or tamper with local browser storage, network packets, database records, or automated grading scripts."],
  [false, "Submit plagiarized work or impersonate another learner during offline or online assessments."],
  [false, "Any detected tab-switching anomalies, unauthorized access attempts, or integrity violations are automatically logged by the system and reported to your supervising Teacher (Admin) and School IT (Superadmin) for appropriate academic and disciplinary action under school policies."],
  [true, "4. Intellectual Property and Learning Materials"],
  [false, "All study modules, PDF handouts, review materials, quiz questions, and system interfaces hosted on PAEZ Hub are the intellectual property of Timoteo Paez Integrated High School, its faculty authors, and the PAEZ Hub development team."],
  [false, "Learning modules may be read in PAEZ Hub or downloaded for personal study."],
  [false, "Unauthorized distribution of learning materials and assessment items, including uploading them to external websites or group chats, is prohibited."],
  [true, "5. Data Privacy Notice (Republic Act No. 10173 Compliance)"],
  [false, "PAEZ Hub respects and protects your personal information in compliance with Republic Act No. 10173 (Data Privacy Act of 2012) and National Privacy Commission (NPC) guidelines for educational institutions:"],
  [false, "Data Collected: The system collects only essential educational data under the principles of transparency, legitimate purpose, and proportionality—specifically your Full Name, Username/Email, Role, Grade Level, Strand, Section, optional Learner Reference Number (when required by your teacher), assessment responses, quiz scores, and basic security audit logs."],
  [false, "Purpose of Processing: Your information is processed exclusively to verify class rosters, administer offline and online quizzes, auto-save answers during network interruptions, synchronize local classroom server records with the Cloud Vault, and generate official gradebook summaries (such as DepEd SF5 and SF10 exports)."],
  [false, "Security and Retention: PAEZ Hub protects your records using encrypted passwords, role-based access controls, authenticated sync tokens, and restricted database permissions. Assessment records are retained only for the duration of the active academic term and system evaluation period, after which they are securely archived or purged in accordance with school retention policies."],
  [false, "Rights of Data Subjects and Minor Learners: Under Section 16 of RA 10173, learners—and parents or legal guardians on behalf of minor students—have the right to be informed, access their personal and academic assessment records, request the correction of inaccurate entries, and request the blocking or deletion of data that is no longer necessary for its declared educational purpose."],
  [true, "6. System Availability and Offline-to-Cloud Synchronization"],
  [false, "Auto-Save and Submission: PAEZ Hub includes local browser auto-save features to protect student answers against temporary Wi-Fi drops. However, it remains the user's responsibility to stay connected to the designated classroom Wi-Fi (Mode A) or stable internet connection (Mode B) until the on-screen submission confirmation appears."],
  [false, "Maintenance: School IT (Superadmin) may temporarily restrict portal access for scheduled database synchronization, security updates, or hardware maintenance."],
  [true, "7. Account Suspension and Termination"],
  [false, "School IT (Superadmin) and authorized faculty (Admin) reserve the right to suspend, lock, or revoke access for any account found to be using falsified credentials, attempting unauthorized server access, or violating academic integrity standards."],
  [true, "8. Amendments and Contact Information"],
  [false, "These Terms and Conditions may be updated as PAEZ Hub transitions across development phases and school implementation policies. Continued use of the platform following any update constitutes acceptance of the revised terms."],
  [false, "For account recovery, grade record verification, or data privacy inquiries, please coordinate directly with your Subject Teacher (Admin), School IT Personnel (Superadmin), or the Timoteo Paez Integrated High School Administration."]
];

function SignupForm({className,onBack,onCreate,invite}) {
  const [fields,setFields]=React.useState({first:"",middle:"",last:"",suffix:"",sex:"",birthdate:"",email:invite?.email || "",password:"",confirm:""});
  const [recovery,setRecovery]=React.useState(()=>securityQuestions.slice(0,3).map(()=>({question:"",answer:""})));
  const [touched,setTouched]=React.useState({});
  const [submitTried,setSubmitTried]=React.useState(false);
  const [reviewed,setReviewed]=React.useState(false);
  const [accepted,setAccepted]=React.useState(false);
  const [error,setError]=React.useState("");
  const [busy,setBusy]=React.useState(false);
  const terms=React.useRef(null);
  const errors={
    first:personNamePattern.test(fields.first.trim()) ? "" : "Enter 1–99 letters. Spaces and hyphens are allowed.",
    middle:!fields.middle || /^[A-Za-zÑñ]{1,2}$/.test(fields.middle) ? "" : "Enter one or two letters.",
    last:personNamePattern.test(fields.last.trim()) ? "" : "Enter 1–99 letters. Spaces and hyphens are allowed.",
    sex:fields.sex ? "" : "Choose your gender.",
    birthdate:fields.birthdate && fields.birthdate<=todayInManila() ? "" : "Enter a birthdate through today.",
    confirm:fields.confirm && fields.confirm===fields.password ? "" : "The passwords must match.",
    email:acceptsEmail(invite?.role,fields.email.trim()) ? "" : emailDomainMessage(invite?.role),
    password:passwordRules.every(([,pass])=>pass(fields.password)) ? "" : "Meet all password requirements."
  };
  const ready=reviewed && !Object.values(errors).some(Boolean) && recovery.every(item=>item.question && recoveryPattern.test(item.answer.trim()));
  React.useEffect(()=>{if(!ready)setAccepted(false);},[ready]);
  function openNotice() {
    terms.current.showModal();
    setReviewed(true);
  }
  function field(key,label,props={}) {
    const warning=(submitTried || touched[key]) && errors[key];
    const Input=props.type==="password" ? PasswordField : AdminField;
    return <div className="spec-form-field"><Input label={label} {...props} value={fields[key]} onBlur={()=>setTouched(previous=>({...previous,[key]:true}))}
      onChange={event=>setFields(previous=>({...previous,[key]:event.target.value}))}
      aria-invalid={warning ? true : undefined} aria-describedby={warning ? "signup-error-"+key : undefined}/>
      {warning && <small id={"signup-error-"+key} className="assessment-error">{warning}</small>}</div>;
  }
  function updateRecovery(index,change) {
    setRecovery(previous=>previous.map((item,i)=>i===index ? {...item,...change} : item));
  }
  async function submit(event) {
    event.preventDefault();
    if(busy)return;
    setSubmitTried(true);
    setError("");
    if(!ready || !accepted)return;
    setBusy(true);
    try { setError(await onCreate(fields,recovery) || ""); }
    catch { setError("Account setup is unavailable. Try again."); }
    finally { setBusy(false); }
  }
  return <div className={className+" signup-spec"} data-name="SignupForm">
    <AdminButton tone={invite ? "return-link" : "admin-back"} onClick={onBack}>‹ Back to sign-in</AdminButton>
    <h1>{invite ? "Set up your "+invite.role+" account" : "Create your account"}</h1>
    <form className="spec-form" aria-busy={busy} onSubmit={submit} noValidate>
      <fieldset className="spec-form"><legend>{invite ? "Staff identity" : "Student identity"}</legend>
        {field("first","First name",{maxLength:99,autoComplete:"given-name",placeholder:"e.g. Maria"})}
        {field("middle","Middle initial (optional)",{maxLength:2,placeholder:"e.g. A"})}
        {field("last","Last name",{maxLength:99,autoComplete:"family-name",placeholder:"e.g. Reyes"})}
        {field("suffix","Suffix (optional)",{maxLength:12,placeholder:"e.g. Jr."})}
        <AdminField label="Gender"><select required value={fields.sex} onChange={event=>setFields(previous=>({...previous,sex:event.target.value}))}><option value="" disabled>Select gender</option><option>Male</option><option>Female</option></select></AdminField>
        {submitTried && errors.sex && <small className="assessment-error">{errors.sex}</small>}
        {field("birthdate","Date of birth",{type:"date",max:todayInManila(),autoComplete:"bday"})}
        {field("email",emailLabel(invite?.role),{type:"email",autoComplete:"email",placeholder:"name@gmail.com",readOnly:Boolean(invite)})}
        {field("password","Password",{type:"password",autoComplete:"new-password"})}
        <PasswordChecklist value={fields.password}/>
        {field("confirm","Confirm password",{type:"password",autoComplete:"new-password",placeholder:"Re-enter your password"})}
      </fieldset>
      <fieldset className="spec-form"><legend>Security questions</legend>
        {recovery.map((item,index)=><div key={index} className="spec-form">
          <AdminField label={"Security question "+(index+1)}><select value={item.question} onChange={event=>updateRecovery(index,{question:event.target.value})}>
            <option value="">Choose a question</option>{securityQuestions.map(question=><option key={question} disabled={recovery.some((other,i)=>i!==index&&other.question===question)}>{question}</option>)}
          </select></AdminField>
          {submitTried && !item.question && <small className="assessment-error">Choose a security question.</small>}
          <PasswordField label={"Answer "+(index+1)} placeholder="Enter your answer" maxLength={99} value={item.answer} onChange={event=>updateRecovery(index,{answer:event.target.value})}/>
          {submitTried && !recoveryPattern.test(item.answer.trim()) && <small className="assessment-error">Enter 1–99 letters and spaces.</small>}
        </div>)}
      </fieldset>
      <div className="signup-consent">
        <div className="spec-choice">
          <input id="signup-agreement" type="checkbox" aria-label="I agree to the Terms and Privacy Notice" disabled={!ready} checked={ready && accepted} aria-describedby={!ready ? "signup-consent-help" : undefined} onChange={event=>setAccepted(event.target.checked)}/>
          <span>{reviewed ? <label htmlFor="signup-agreement">I agree to the </label> : <button type="button" aria-haspopup="dialog" onClick={openNotice}>I agree to the </button>}{" "}<button className="signup-notice-link" type="button" aria-haspopup="dialog" onClick={openNotice}>Terms and Privacy Notice</button></span>
        </div>
        {!ready && <small id="signup-consent-help" role="status">{!reviewed ? "Open the Terms and Privacy Notice to review it." : Object.values(errors).find(Boolean) || "Choose three security questions and enter a valid answer for each."}</small>}
        {submitTried && !accepted && <small className="assessment-error" role="alert">Accept the notice to continue.</small>}
      </div>
      {error && <p className="assessment-error" role="alert">{error}</p>}
      <AdminButton tone="primary" type="submit" disabled={busy}>{invite ? "Create staff account" : "Create student account"}</AdminButton>
    </form>
    <dialog className="admin-dialog spec-terms" ref={terms} aria-labelledby="signup-notice-title">
      <h2 id="signup-notice-title">PAEZ Hub Terms and Conditions &amp; Data Privacy Notice</h2>
      <div tabIndex={0} className="spec-terms-copy">
        {signupNotice.map(([heading,line],index)=>{
          const prefix=line.match(/^([^:]{1,55}:) /)?.[1];
          return heading ? <h3 key={index}>{line}</h3> :
            <p key={index}>{prefix ? <><strong>{prefix}</strong>{line.slice(prefix.length)}</> : line}</p>;
        })}
      </div>
      <div className="admin-buttons"><AdminButton tone="primary" onClick={()=>terms.current.close()}>Done</AdminButton></div>
    </dialog>
  </div>;
}
function PreviewEmailCode({email,onVerified}) {
  const [challenge,setChallenge]=React.useState(null);
  const [error,setError]=React.useState("");
  const [online,setOnline]=React.useState(()=>navigator.onLine);
  React.useEffect(()=>{
    const update=()=>setOnline(navigator.onLine);
    window.addEventListener("online",update);
    window.addEventListener("offline",update);
    return ()=>{window.removeEventListener("online",update);window.removeEventListener("offline",update);};
  },[]);
  function send() {
    const code=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000);
    setChallenge({code,expires:Date.now()+300000,attempts:0});
    setError("");
  }
  return <form className="spec-form" onSubmit={event=>{
    event.preventDefault();
    if(!online || !challenge)return;
    if(Date.now()>=challenge.expires || challenge.attempts>=3)return setError("This code is no longer valid. Request a new one.");
    if(new FormData(event.currentTarget).get("code")===challenge.code)return onVerified();
    const attempts=challenge.attempts+1;
    setChallenge({...challenge,attempts});
    setError(attempts===3 ? "Too many incorrect attempts. Request a new code." : "Incorrect code. Attempts left: "+(3-attempts));
  }}>
    <p>{email}</p>
    {!online && <p>Connect to the internet to use email verification.</p>}
    <AdminButton tone="soft" disabled={!online} onClick={send}>{challenge ? "Generate a new preview code" : "Generate preview code"}</AdminButton>
    {challenge && <>
      <p>Preview email code: <strong>{challenge.code}</strong>. Valid for 5 minutes.</p>
      <AdminField label="6-digit code" name="code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" required/>
      <AdminButton tone="primary" type="submit" disabled={!online || challenge.attempts>=3}>Verify code</AdminButton>
    </>}
    {error && <p className="assessment-error" role="alert">{error}</p>}
  </form>;
}

const accountSettings = [
  ["Edit Account Information","Name, gender, birthdate, and account details"],
  ["Email Verification","Verify your email address"],
  ["Security Questions","Used for offline password recovery"],
  ["Change Password","Update your account password"]
];
function AccountSettings({kind,account,email,verify,onSave,onClose}) {
  const [password,setPassword]=React.useState("");
  const [error,setError]=React.useState("");
  const [busy,setBusy]=React.useState(false);
  const [questions,setQuestions]=React.useState(null);
  const [current,setCurrent]=React.useState("");
  const profile=account?.profile;
  const edit=kind==="Edit Account Information";
  const security=kind==="Security Questions";
  if(!account)return <><p>Sign in to manage your account settings.</p><div className="admin-buttons"><AdminButton tone="plain" onClick={onClose}>Close</AdminButton></div></>;
  if(kind==="Academic Details")return <AcademicDetails academic={account.academic} email={email} onSave={onSave} onClose={onClose}/>;
  if(kind==="Email Verification")return <>
    {account.emailVerified ? <p>Verified ✓</p> : <PreviewEmailCode email={email} onVerified={()=>onSave({emailVerified:true})}/>}
    <div className="admin-buttons"><AdminButton tone="plain" onClick={onClose}>Close</AdminButton></div>
  </>;
  return <form className="spec-form account-settings-form" aria-busy={busy} onSubmit={async event=>{
    event.preventDefault();
    if(busy)return;
    const values=Object.fromEntries(new FormData(event.currentTarget));
    setError("");
    setBusy(true);
    try {
      if(edit){
        const next=accountProfile(values);
        if(!personNamePattern.test(next.first) || !personNamePattern.test(next.last) ||
          (next.middle && !/^[A-Za-zÑñ]{1,2}$/.test(next.middle)) || next.birthdate>todayInManila())return setError("Check your name and date of birth.");
        return onSave({name:profileName(next),profile:next});
      }
      if(!await verify(current))return setError("Enter your current password.");
      if(security){
        if(!questions){
          setQuestions(Array.from({length:3},(_,index)=>account.recovery?.[index]?.question || ""));
          return;
        }
        const answers=questions.map((_,index)=>normalizeRecovery(values["answer-"+index]));
        const retained=questions.map((question,index)=>question===account.recovery?.[index]?.question && !answers[index]);
        if(answers.some((answer,index)=>!retained[index] && !recoveryPattern.test(answer)))return setError("Use letters and spaces for each new recovery answer.");
        const recovery=await Promise.all(questions.map(async(question,index)=>retained[index] ? account.recovery[index] : {question,digest:await staffPasswordDigest(answers[index],account.salt)}));
        return onSave({recovery});
      }
      if(!passwordRules.every(([,test])=>test(password)))return setError("Meet all password requirements.");
      if(password!==values.confirm)return setError("The passwords must match.");
      onSave({passwordDigest:await staffPasswordDigest(password,account.salt)});
    } catch {setError("The changes could not be saved. Try again.");}
    finally {setBusy(false);}
  }}>
    {edit ? <>
      <AdminField editable label="First name" name="first" defaultValue={profile?.first} placeholder="e.g. Maria" maxLength={99} required/>
      <AdminField editable label="Middle initial (optional)" name="middle" placeholder="e.g. A" defaultValue={profile?.middle} maxLength={2}/>
      <AdminField editable label="Last name" name="last" defaultValue={profile?.last} placeholder="e.g. Reyes" maxLength={99} required/>
      <AdminField editable label="Suffix (optional)" name="suffix" defaultValue={profile?.suffix} maxLength={12}/>
      <AdminField editable label="Gender"><select name="sex" defaultValue={profile?.sex || ""} required><option value="" disabled>Select gender</option><option>Male</option><option>Female</option></select></AdminField>
      <AdminField editable label="Date of birth" name="birthdate" type="date" defaultValue={profile?.birthdate} max={todayInManila()} required/>
      <fieldset className="spec-form account-locked-fields"><legend>Account details</legend>
        <AdminField label={gmailPattern.test(email) ? emailLabel(account.role) : "Email address"} value={email} disabled/>
        <AdminField label="Account role" value={account.role} disabled/>
        <AdminField label="Account status" value={account.suspended ? "Suspended" : account.deletedAt ? "Deleted" : "Active"} disabled/>
        <AdminField label="System UUID" value={account.user_uuid || "—"} disabled/>
      </fieldset>
    </> : <>
      {!questions && <fieldset className="spec-form account-security-fields"><legend>Confirm your identity</legend>
        <PasswordField label="Current password" name="current" autoComplete="current-password" value={current} onChange={event=>setCurrent(event.target.value)} required/>
      </fieldset>}
      {security ? questions?.map((question,index)=><div className="spec-form" key={index}>
        <AdminField label={"Security question "+(index+1)}><select value={question} required onChange={event=>{
          const value=event.target.value;
          setQuestions(items=>items.map((item,i)=>i===index ? value : item));
        }}>
          <option value="">Choose a question</option>
          {securityQuestions.map(option=><option key={option} disabled={questions.includes(option) && option!==question}>{option}</option>)}
        </select></AdminField>
        <PasswordField label={"Answer "+(index+1)} name={"answer-"+index} maxLength={99}
          placeholder={question===account.recovery?.[index]?.question ? "Leave blank to keep the saved answer" : "Enter a new answer"}/>
      </div>) : <fieldset className="spec-form account-security-fields"><legend>Choose a new password</legend>
        <PasswordField label="New password" autoComplete="new-password" value={password} onChange={event=>setPassword(event.target.value)} required/>
        <PasswordChecklist value={password}/>
        <PasswordField label="Confirm password" name="confirm" autoComplete="new-password" required/>
      </fieldset>}
    </>}
    {error && <p className="assessment-error" role="alert">{error}</p>}
    <div className="admin-buttons"><AdminButton tone="plain" onClick={onClose} disabled={busy}>Cancel</AdminButton><AdminButton type="submit" tone="primary" disabled={busy}>{security && !questions ? "Unlock questions" : "Save changes"}</AdminButton></div>
  </form>;
}

function AccountRecovery({accounts,role,onReset,onCancel}) {
  const [email,setEmail]=React.useState("");
  const [selected,setSelected]=React.useState("");
  const [method,setMethod]=React.useState(()=>navigator.onLine ? "cloud" : "local");
  const [verified,setVerified]=React.useState(false);
  const [password,setPassword]=React.useState("");
  const [error,setError]=React.useState("");
  const [busy,setBusy]=React.useState(false);
  const account=accounts[selected];
  async function submit(event) {
    event.preventDefault();
    if(busy)return;
    setError("");
    if(!account) {
      const address=email.trim().toLowerCase(), match=accounts[address];
      if(!match || !acceptsAccountEmail(role,address,match) || match.role!==role || match.deletedAt || match.suspended)return setError("Enter the email address for an active account.");
      if(method==="cloud" && (!navigator.onLine || !match.emailVerified))return setError("Cloud recovery requires internet and a verified email. You can use security questions instead.");
      if(method==="local" && match.recovery?.length!==3)return setError("This account needs three recovery questions.");
      setSelected(address);
      return;
    }
    const form=new FormData(event.currentTarget);
    if(verified && !passwordRules.every(([,test])=>test(password)))return setError("Meet all password requirements.");
    if(verified && password!==form.get("confirm"))return setError("The passwords must match.");
    setBusy(true);
    try {
      if(!verified){
        if(method!=="local")return;
        const answers=await Promise.all(account.recovery.map((item,index)=>staffPasswordDigest(normalizeRecovery(form.get("answer-"+index)),account.salt)));
        if(answers.some((digest,index)=>digest!==account.recovery[index].digest))return setError("One or more recovery answers do not match.");
        setVerified(true);
        return;
      }
      await onReset(selected,password);
    } catch {setError("Password reset failed. Try again.");}
    finally {setBusy(false);}
  }
  if(account && method==="cloud" && !verified)return <section className="spec-form spec-dialog-body">
    <h2>Verify your email</h2>
    <PreviewEmailCode email={selected} onVerified={()=>setVerified(true)}/>
    <AdminButton tone="plain" onClick={()=>setSelected("")}>Change recovery method</AdminButton>
    <AdminButton tone="admin-back" onClick={onCancel}>Back to sign-in</AdminButton>
  </section>;
  return <form className="spec-form spec-dialog-body" aria-busy={busy} onSubmit={submit}>
    <h2>Reset password</h2>
    {!account ? <>
      <AdminField label={emailLabel(role)} placeholder="name@gmail.com" type="email" required value={email} onChange={event=>setEmail(event.target.value)}/>
      <AdminField label="Recovery method"><select value={method} onChange={event=>{setMethod(event.target.value);setError("");}}><option value="cloud">Cloud email code</option><option value="local">Local security questions</option></select></AdminField>
    </> : !verified ? account.recovery.map((item,index)=><PasswordField key={item.question} label={item.question} name={"answer-"+index} maxLength={99} required/>) : <>
      <PasswordField label="New password" autoComplete="new-password" value={password} onChange={event=>setPassword(event.target.value)} required/>
      <PasswordChecklist value={password}/>
      <PasswordField label="Confirm password" name="confirm" autoComplete="new-password" required/>
    </>}
    {error && <p className="assessment-error" role="alert">{error}</p>}
    <div className="admin-buttons"><AdminButton tone="admin-back" disabled={busy} onClick={onCancel}>Back to sign-in</AdminButton>
      <AdminButton type="submit" tone="primary" disabled={busy}>{verified ? "Reset password" : "Continue"}</AdminButton></div>
  </form>;
}
function IssueForm({onClose,onSubmit}) {
  const [error,setError]=React.useState("");
  return <form className="spec-form" onSubmit={event=>{
    event.preventDefault();
    const data=new FormData(event.currentTarget);
    const summary=data.get("summary").trim(), description=data.get("description").trim();
    if(!summary || !description) {setError("Enter a summary and description.");return;}
    onSubmit({kind:data.get("kind"),summary,description,rating:data.get("rating"),device:navigator.userAgent});
  }}>
    <h2 className="dialog-title" id="issue-title">Report an issue</h2>
    <AdminField label="Category"><select name="kind"><option>Technical issue</option><option>Assessment error</option><option>Feedback</option></select></AdminField>
    <AdminField label="Summary" name="summary" maxLength={99} required pattern=".*\S.*"/>
    <AdminField label="Description"><textarea name="description" maxLength={500} required/></AdminField>
    <AdminField label="Usability rating (optional)"><select name="rating"><option value="">Choose a rating</option>{[1,2,3,4,5].map(rating=><option key={rating}>{rating}</option>)}</select></AdminField>
    {error && <p className="assessment-error" role="alert">{error}</p>}
    <div className="admin-buttons"><AdminButton tone="plain" onClick={onClose}>Cancel</AdminButton><AdminButton type="submit" tone="primary">Send report</AdminButton></div>
  </form>;
}

function AcademicDetails({academic,email,onSave,onClose}) {
  const [error,setError]=React.useState("");
  return <form className="spec-form account-settings-form" onSubmit={event=>{
    event.preventDefault();
    const {grade,strand,section}=Object.fromEntries(new FormData(event.currentTarget));
    const trimmedSection=section.trim();
    if(!schoolGrades.includes(grade) || !schoolStrands.includes(strand) || !sectionPattern.test(trimmedSection)){
      setError("Choose your grade and strand, and enter a valid section.");
      return;
    }
    onSave({academic:{grade,strand,section:trimmedSection}});
  }}>
    <AdminField label="Gmail address" value={email} disabled/>
    <AdminField editable label="Grade level"><select name="grade" defaultValue={academic?.grade || ""} required>
      <option value="" disabled>Select grade</option>{schoolGrades.map(grade=><option key={grade}>{grade}</option>)}
    </select></AdminField>
    <AdminField editable label="Strand"><select name="strand" defaultValue={normalizeStrand(academic?.strand) || ""} required>
      <option value="" disabled>Select strand</option>{schoolStrands.map(strand=><option key={strand}>{strand}</option>)}
    </select></AdminField>
    <AdminField editable label="Section" name="section" defaultValue={academic?.section || ""} maxLength={40} required/>
    {error && <p role="alert" className="assessment-error">{error}</p>}
    <div className="admin-buttons"><AdminButton tone="plain" onClick={onClose}>Cancel</AdminButton><AdminButton type="submit" tone="primary">Save changes</AdminButton></div>
  </form>;
}

function ExemptionRequestForm({catalog,assessments,student,onCancel,onSubmit}) {
  const subjects=[...new Set(assessments.map(item=>item.subject))];
  const [subject,setSubject]=React.useState(()=>subjects.length===1 ? String(subjects[0]) : "");
  const [assessmentId,setAssessmentId]=React.useState("");
  const [file,setFile]=React.useState(null);
  const [error,setError]=React.useState("");
  const entry=subject==="" ? null : catalog[Number(subject)];
  const options=entry ? assessments.filter(item=>item.subject===Number(subject)) : [];
  const selected=options.find(item=>item.id===assessmentId);
  const academic={
    grade:student?.academic?.grade || entry?.[5].grade,
    strand:normalizeStrand(student?.academic?.strand || entry?.[5].strand),
    section:student?.academic?.section || entry?.[2]
  };
  const academicPlaceholder=subjects.length ? "Select a subject" : "—";
  return <form className="spec-form spec-dialog-body exemption-request-form" onSubmit={event=>{
    event.preventDefault();
    const reason=new FormData(event.currentTarget).get("reason").trim();
    if(!selected || !reason){
      setError("Choose a subject and assessment and enter a reason.");
      return;
    }
    const message=onSubmit({subject:selected.subject,assessmentId:selected.id,reason,file,academic});
    if(message)setError(message);
  }}>
    <PortalPanelHeading title="Request an exemption token"/>
    {assessments.length ? <>
      <div className="exemption-request-academics">
        <PortalDetails rows={[["Grade level",academic.grade || academicPlaceholder],["Strand",academic.strand || academicPlaceholder],
          ["Section",academic.section || academicPlaceholder]]}/>
      </div>
      <div className="assessment-question-fields">
        <AdminField label="Subject"><select value={subject} required onChange={event=>{
          setSubject(event.target.value);setAssessmentId("");setError("");
        }}><option value="" disabled>Select subject</option>{subjects.map(index=>
          <option key={index} value={index}>{classTitle(catalog[index])}</option>)}</select></AdminField>
        <AdminField label="Assessment"><select value={assessmentId} disabled={!entry} required onChange={event=>{setAssessmentId(event.target.value);setError("");}}>
          <option value="" disabled>Select assessment</option>{options.map(item=><option key={item.id} value={item.id}>{item.title}</option>)}
        </select></AdminField>
      </div>
      {selected && <PortalDetails rows={[["Teacher",entry[5].faculty || "Teacher name unavailable"]]}/>}
      <AdminField label="Reason"><textarea name="reason" rows={3} maxLength={500} placeholder="Explain why you need an exemption token" required/></AdminField>
      <AdminField label="Supporting file (optional)"><input type="file" accept=".pdf,.jpg,.jpeg,.png" aria-describedby="exemption-file-limit"
        onChange={event=>{
          const files=event.currentTarget.files;
          const next=files[0];
          if(files.length>1 || (next && (!/\.(pdf|jpe?g|png)$/i.test(next.name) || !next.size || next.size>makeupFileLimit))){
            event.currentTarget.value="";setFile(null);setError("Choose one PDF, JPG or PNG file up to 3 MB.");
            return;
          }
          setFile(next || null);setError("");
        }}/></AdminField>
      <small id="exemption-file-limit">One PDF, JPG or PNG, up to 3 MB.</small>
    </> : <p>No assessments are available for an exemption request in your enrolled classes.</p>}
    {error && <p role="alert" className="assessment-error">{error}</p>}
    <div className="admin-buttons"><AdminButton tone="plain" onClick={onCancel}>Cancel</AdminButton>
      <AdminButton type="submit" tone="primary" disabled={!assessments.length}>Send request</AdminButton></div>
  </form>;
}
function CreateClassForm({classes,onCancel,onCreate}) {
  const [error,setError]=React.useState("");
  const [busy,setBusy]=React.useState(false);
  const [slots,setSlots]=React.useState([0]);
  const nextSlot=React.useRef(1);
  return <form className="spec-form" onSubmit={async event=>{
    event.preventDefault();
    if(busy)return;
    const values=Object.fromEntries(new FormData(event.currentTarget));
    const subject=values.subject.trim(), section=values.section.trim();
    const schedule=slots.map(slot=>({day:values["day-"+slot],start:values["start-"+slot],end:values["end-"+slot]}));
    if(!subject || !sectionPattern.test(section) || schedule.some(({start,end})=>!start || !end || end<=start))
      return setError("Enter a subject and section, and set each end time after its start time.");
    if(schedule.some((slot,index)=>schedule.slice(0,index).some(other=>slot.day===other.day && slot.start<other.end && slot.end>other.start)))
      return setError("Meeting times on the same day must not overlap.");
    if(classes.some(entry=>classLifecycle(entry)!=="Purged" && [entry[1],entry[2],entry[5].grade,normalizeStrand(entry[5].strand)].join("|").toLowerCase()===[subject,section,values.grade,values.strand].join("|").toLowerCase())) return setError("This class already exists.");
    const initials=subject.split(/\s+/).slice(0,4).map(word=>word[0]).join("").toUpperCase().replace(/[^A-Z0-9]/g,"") || "CLASS";
    setBusy(true);
    try {
      const code=await previewCode("class",{subject,grade:values.grade});
      onCreate([initials,subject,section,code,0,{grade:values.grade,strand:values.strand,description:values.description,schedule,createdAt:Date.now()}]);
    } catch {setError("Could not generate a class code. Try again while connected to the Hub.");}
    finally {setBusy(false);}
  }}>
    <h2 id="admin-dialog-title">Create class</h2>
    <AdminField label="Grade level"><select name="grade">{schoolGrades.map(grade=><option key={grade}>{grade}</option>)}</select></AdminField>
    <AdminField label="Strand"><select name="strand">{schoolStrands.map(strand=><option key={strand}>{strand}</option>)}</select></AdminField>
    <AdminField label="Subject name" name="subject" maxLength={99} required/>
    <AdminField label="Section" name="section" maxLength={40} required/>
    <AdminField label="Description"><textarea name="description" maxLength={500}/></AdminField>
    {slots.map((slot,index)=><fieldset className="spec-form class-destination" key={slot} disabled={busy}>
      <legend>{index===0 ? "Class schedule" : "Additional meeting "+index}</legend>
      <AdminField label="Day"><select name={"day-"+slot}>{schoolDays.map(day=><option key={day}>{day}</option>)}</select></AdminField>
      <div className="assessment-question-fields">
        <AdminField label="Start time" name={"start-"+slot} type="time" required/>
        <AdminField label="End time" name={"end-"+slot} type="time" required/>
      </div>
      {index>0 && <AdminButton tone="plain" onClick={()=>setSlots(items=>items.filter(item=>item!==slot))}>Remove meeting</AdminButton>}
    </fieldset>)}
    <AdminButton tone="outline" disabled={busy} onClick={()=>{const slot=nextSlot.current++;setSlots(items=>[...items,slot]);}}>+ Add meeting time</AdminButton>
    {error && <p role="alert" className="assessment-error">{error}</p>}
    <div className="admin-buttons"><AdminButton tone="plain" disabled={busy} onClick={onCancel}>Cancel</AdminButton><AdminButton type="submit" tone="primary" disabled={busy}>Create class</AdminButton></div>
  </form>;
}

function AccessCodeForm({classes,assessments,subject,onCancel,onGenerate,initialKind="pin",request,student}) {
  const [target,setTarget]=React.useState(subject);
  const [kind,setKind]=React.useState(initialKind);
  const [assessmentId,setAssessmentId]=React.useState(request?.assessmentId || "");
  const [error,setError]=React.useState("");
  const [busy,setBusy]=React.useState(false);
  const choices=assessments.filter(item=>item.state==="Published" && item.subject===target);
  const selected=choices.find(item=>item.id===assessmentId);
  return <form className="spec-form" onSubmit={async event=>{
    event.preventDefault();
    if(busy)return;
    const values=new FormData(event.currentTarget);
    if(!validWindow(values.get("start"),values.get("end")))return setError("Start must be current or future, and end must follow it.");
    if((kind==="makeup" || assessmentId) && !selected)return setError("Choose a published assessment.");
    const start=scheduleTime(values.get("start"));
    const end=scheduleTime(values.get("end"));
    if(kind==="pin" && selected && (start<scheduleTime(selected.start) || end>assessmentClosing(selected)))
      return setError("Choose a PIN window within the assessment’s scheduled time.");
    setBusy(true);
    try {
      await onGenerate({subject:target,kind,assessmentId:selected?.id,studentKey:request?.studentKey || student?.number,
        requestId:request?.id,start,end});
    } catch {setError("Could not generate a code for this class and time window. Check the selection and Hub connection.");}
    finally {setBusy(false);}
  }}>
    <h2 id="admin-dialog-title">{request || initialKind==="makeup" ? "Generate exemption token" : "Generate access code"}</h2>
    {request || student ? <PortalDetails compact rows={[
      ["Student",request?.studentName || student.name],["Subject and section",classTitle(classes[target])],
      ...(request ? [["Assessment",selected?.title]] : [])
    ]}/> :
      <ClassTarget classes={classes} value={target} onChange={index=>{setTarget(index);setAssessmentId("");}}/>}
    {!request && initialKind==="pin" && <AdminField label="Code type"><select value={kind} onChange={event=>{setKind(event.target.value);setAssessmentId("");}}>
      <option value="pin">Session PIN</option><option value="makeup">Single-use exemption token</option></select></AdminField>}
    {!request && <AdminField label="Assessment"><select value={assessmentId} required={kind==="makeup"} onChange={event=>setAssessmentId(event.target.value)}>
      <option value="" disabled={kind==="makeup"}>{kind==="makeup" ? "Select assessment" : "Class session only"}</option>
      {choices.map(item=><option value={item.id} key={item.id}>{item.title}</option>)}</select></AdminField>}
    {selected && <p>Assessment schedule · {timestamp(scheduleTime(selected.start))} – {timestamp(assessmentClosing(selected))} PHT</p>}
    <ScheduleFields/>
    {error && <p role="alert" className="assessment-error">{error}</p>}
    <div className="admin-buttons"><AdminButton tone="plain" disabled={busy} onClick={onCancel}>Cancel</AdminButton><AdminButton type="submit" tone="primary" disabled={busy}>Generate code</AdminButton></div>
  </form>;
}

const assessmentPoints = (assessment,question)=>Number(assessment.scoring==="uniform" ? assessment.uniformPoints : question.points)||0;
function gradeAssessment(assessment,questions,responses) {
  const correct=questions.filter(item=>{
    const response=responses[item.id];
    if(Array.isArray(item.answer))return response?.length===item.answer.length && item.answer.every(choice=>response.includes(choice));
    if(item.kind==="text")return response?.trim().toLowerCase()===item.answer.trim().toLowerCase();
    return response===item.answer;
  });
  return {score:correct.reduce((sum,item)=>sum+assessmentPoints(assessment,item),0),
    total:questions.reduce((sum,item)=>sum+assessmentPoints(assessment,item),0),correctCount:correct.length};
}
function QuestionAnswerEditor({question,update}) {
  if(question.kind==="text") return <AdminField label="Accepted answer" required pattern=".*\S.*" value={question.answer} onChange={event=>update({answer:event.target.value})}/>;
  return <div className="assessment-question-fields">
    {question.choices.map((choice,index)=>question.kind!=="boolean" && <AdminField key={index} label={"Option "+assessmentChoices[index]} required pattern=".*\S.*" value={choice} onChange={event=>update({choices:question.choices.map((value,i)=>i===index ? event.target.value : value)})}/>)}
    {question.kind==="multiple" ? <fieldset className="assessment-correct-options"><legend>Correct options</legend>{question.choices.map((choice,index)=>{
      const letter=assessmentChoices[index];
      return <label className="spec-choice" key={letter}><input type="checkbox" checked={question.answer.includes(letter)} onChange={event=>update({answer:event.target.checked ? [...question.answer,letter] : question.answer.filter(value=>value!==letter)})}/> <span>{letter}{choice && " · "+choice}</span></label>;
    })}</fieldset> : <AdminField label="Correct answer"><select required value={question.answer} onChange={event=>update({answer:event.target.value})}>
      <option value="">Select an option</option>{question.choices.map((choice,index)=><option key={index} value={assessmentChoices[index]}>{assessmentChoices[index]}{choice && " · "+choice}</option>)}
    </select></AdminField>}
  </div>;
}

function shuffle(items) {
  const shuffled=[...items];
  for(let i=shuffled.length-1;i>0;i--) {
    const j=Math.floor(Math.random()*(i+1));
    [shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];
  }
  return shuffled;
}
const isExam = item=>Boolean(item?.type?.endsWith(" Exam"));

function ExamCard({children,className=""}) {
  return <section className={"screen-264-1139-content-card "+className}>{children}</section>;
}

function ExamPage({step,onBack,backLabel,children}) {
  const title=React.useRef(null);
  React.useEffect(()=>{if(step===0 || step===3)title.current?.focus({preventScroll:true});},[step]);
  return <section aria-label="Assessment">
    <div className="screen-264-1139-page-content student-exam-content">
      <button type="button" className="student-exam-back" onClick={onBack}>
        <img src="./assets/02d9f436-9db2-488a-8f85-cf32a5562755.svg" alt=""/>{backLabel}
      </button>
      <ol className="screen-264-1139-examination-steps" aria-label="Assessment steps">
        {["Instructions","Answer","Review","Result"].map((label,index)=><li key={label}
          className="screen-264-1139-workflow-step" aria-current={step===index ? "step" : undefined}>
          <div className={index<=step ? "screen-264-1139-step-indicator" : "screen-264-1139-step-indicator-2"}/>
          <span className={step===index ? "screen-264-1139-p-6" : "screen-264-1139-p-5"}>{label}</span>
        </li>)}
      </ol>
      <div className="student-exam-layout" data-step={step} ref={title} tabIndex={-1}>{children}</div>
    </div>
  </section>;
}

function ExamResult({assessment,result,released=true,subject,student,faculty,onTasks,onHome}) {
  const exam=isExam(assessment);
  const percentage=result.total ? Math.round(100*result.score/result.total) : 0;
  const questionCount=assessment.questions.length;
  const format=[assessment.asynchronous && assessment.minutes ? assessment.minutes+" minutes" : null,
    questionCount+(questionCount===1 ? " question" : " questions")].filter(Boolean).join(" · ");
  return <ExamPage step={3} backLabel="Back to Tasks" onBack={onTasks}>
    <div className="screen-264-1490-overview student-exam-wide">
      <div className="screen-264-1490-overview-panel">
        <div className="screen-264-1490-div-9"/>
        <p className="screen-264-1490-p-7">{exam ? "EXAMINATION COMPLETE" : "ASSESSMENT COMPLETE"}</p>
        <h2 className="screen-264-1490-p-8">Successfully submitted.</h2>
        <p className="screen-264-1490-p-9">{released ? "Your score is ready." : "We’ve received your answers. You’ll be notified when your score is released."}</p>
        <p className="screen-264-1490-p-7">✓ Saved to Assessments</p>
      </div>
    </div>
    <ExamCard><div className="screen-264-1490-card-heading">
      <p className="screen-264-1139-p-7">{subject}</p>
      <h2 className="screen-264-1139-p-12">{assessment.title}</h2>
    </div><div className="screen-264-1490-result-score">
      {released ? <><strong className="screen-264-1490-p-12">{percentage}%</strong>
        <p className="screen-264-1490-p-13">{result.score} of {result.total} points</p>
        {result.correctCount!=null && <p className="screen-264-1490-p-14">{result.correctCount} of {questionCount} questions correct</p>}</> :
        <p className="screen-264-1490-p-13">Score pending</p>}
    </div></ExamCard>
    <ExamCard><p className="screen-264-1139-p-11">{exam ? "YOUR EXAM RECORD" : "YOUR ASSESSMENT RECORD"}</p>
      <h2 className="screen-264-1139-p-12">Submission summary</h2>
      <PortalDetails rows={[["Student",student || "Student"],["Class",subject],["Professor",faculty],[exam ? "Exam format" : "Assessment format",format],
        ["Status",result.expired ? "Submitted when time expired" : released ? "Completed · Result available" : "Completed · Awaiting score release"]]}/>
      <p className="screen-264-1490-p-14">Your response was recorded for this session.</p>
    </ExamCard>
    <AdminButton tone="primary" onClick={onTasks}>Back to Tasks ›</AdminButton>
    <AdminButton tone="primary" onClick={onHome}>Go to Home ⌂</AdminButton>
  </ExamPage>;
}

function AssessmentAttempt({assessment,subject,onComplete,onLock,onVisibilityChange}) {
  const assessmentName=isExam(assessment) ? "examination" : "assessment";
  const [questions]=React.useState(()=>assessment.draft?.questions || (assessment.shuffleQuestions ? shuffle(assessment.questions) : assessment.questions).map(question=>{
    const options=question.choices.map((label,index)=>({label,value:assessmentChoices[index]}));
    return {...question,options:assessment.shuffleChoices ? shuffle(options) : options};
  }));
  const [deadline]=React.useState(()=>assessment.draft?.deadline ?? Math.min(assessment.closing,assessment.asynchronous ? Date.now()+60000*Number(assessment.minutes) : Infinity));
  const [remaining,setRemaining]=React.useState(()=>Math.max(0,Math.ceil((deadline-Date.now())/1000)));
  const [index,setIndex]=React.useState(assessment.draft?.index ?? 0);
  const [responses,setResponses]=React.useState(assessment.draft?.responses || {});
  const [review,setReview]=React.useState(false);
  const [details,setDetails]=React.useState(false);
  const [confirmed,setConfirmed]=React.useState(false);
  const [flags,setFlags]=React.useState(assessment.draft?.flags || {});
  const heading=React.useRef(null);
  const finished=React.useRef(false);
  const focusLosses=React.useRef(0);
  const wasHidden=React.useRef(false);
  const question=questions[index];
  const value=responses[question.id] ?? (question.kind==="multiple" ? [] : "");
  const answered=Array.isArray(value) ? value.length>0 : Boolean(value.trim());
  function finish(expired) {
    if(finished.current)return;
    finished.current=true;
    onComplete({...gradeAssessment(assessment,questions,responses),expired,submittedAt:expired ? deadline : Date.now()});
  }
  React.useEffect(()=>{
    const timer=setInterval(()=>setRemaining(Math.max(0,Math.ceil((deadline-Date.now())/1000))),250);
    return ()=>clearInterval(timer);
  },[deadline]);
  React.useEffect(()=>{if(remaining===0)finish(true);},[remaining]);
  React.useEffect(()=>{
    function checkFocus() {
      const hidden=document.hidden;
      if(finished.current || hidden===wasHidden.current)return;
      const time=Date.now();
      if(time>=deadline){finish(true);return;}
      wasHidden.current=hidden;
      onVisibilityChange(hidden,time);
      if(!hidden)return;
      focusLosses.current+=1;
      if(focusLosses.current<3)return;
      finished.current=true;
      onLock({questions,responses,flags,index,deadline},time);
    }
    document.addEventListener("visibilitychange",checkFocus);
    checkFocus();
    return ()=>document.removeEventListener("visibilitychange",checkFocus);
  },[responses,flags,index,deadline,onLock,onVisibilityChange]);
  React.useEffect(()=>{heading.current?.focus();},[index,review]);
  const respond=answer=>setResponses(previous=>({...previous,[question.id]:answer}));
  const timeLeft=Math.floor(remaining/60)+":"+String(remaining%60).padStart(2,"0")+" remaining";
  const goToQuestion=next=>{setIndex(next);setReview(false);setConfirmed(false);};
  const submit=()=>finish(Date.now()>=deadline);
  const answeredCount=Object.entries(responses).filter(([,response])=>Array.isArray(response) ? response.length : response.trim()).length;
  const points=assessmentPoints(assessment,question);
  const summary=<ExamCard className="student-exam-progress-card">
    <p className="screen-264-1139-p-7">{subject}</p>
    <h2 className="screen-264-1139-p-12">{assessment.title}</h2>
    <div className="screen-264-1139-progress-and-timer">
      <p className="screen-264-1139-p-9">{review ? answeredCount+" of "+questions.length+" answered" : "Question "+(index+1)+" of "+questions.length}</p>
      <div className="screen-264-1139-time-remaining">
        <img className="screen-264-1139-clock-3" src="./assets/3118376b-24c3-46d3-be53-afc4e65a8300.svg" alt=""/>
        <p className="screen-264-1139-p-10" role="timer">{timeLeft}</p>
      </div>
    </div>
    <div className="screen-264-1139-answer-progress" role="progressbar" aria-label="Questions answered"
      aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={answeredCount}>
      <div className="screen-264-1139-answered-portion" style={{width:100*answeredCount/questions.length+"%"}}/>
    </div>
  </ExamCard>;
  if(details) return <ExamPage step={0} backLabel="Back to questions" onBack={()=>setDetails(false)}>
    <ExamCard><h2 className="screen-264-1139-p-12">{assessment.title}</h2>
      {assessment.instructions && <p className="assessment-instructions">{assessment.instructions}</p>}
      <p role="timer">{timeLeft}</p>
      <AdminButton tone="primary" onClick={()=>setDetails(false)}>Resume {assessmentName}</AdminButton>
    </ExamCard>
  </ExamPage>;
  return <ExamPage step={review ? 2 : 1} backLabel={review ? "Back to questions" : "Back to "+assessmentName+" details"}
    onBack={()=>review ? goToQuestion(index) : setDetails(true)}>
    {review ? <>
      <div className="student-exam-column">
        {summary}
        <ExamCard><p className="screen-264-1139-p-11">{answeredCount} OF {questions.length} ANSWERED</p>
          <h2 className="screen-264-1139-p-12" ref={heading} tabIndex={-1}>{answeredCount===0 ? "No answer selected" : "Review your answers"}</h2>
          <div className="student-exam-counts"><span>{answeredCount} answered</span><span>{questions.length-answeredCount} unanswered · {Object.values(flags).filter(Boolean).length} flagged</span></div>
        </ExamCard>
      </div>
      <div className="student-exam-column">
        <ExamCard><h2 className="screen-264-1139-p-12">Answer summary</h2>
          <ol className="student-exam-review">{questions.map((item,i)=>{
            const response=responses[item.id];
            const labels=item.kind==="text" ? response?.trim() : item.options
              .filter(option=>Array.isArray(response) ? response.includes(option.value) : response===option.value)
              .map(option=>option.label).join(", ");
            return <li key={item.id}><div><small>Question {i+1}{flags[item.id] ? " · Flagged" : ""}</small>
              <p>{labels || "Unanswered"}</p></div>
              <AdminButton tone="plain" aria-label={"Edit question "+(i+1)} onClick={()=>goToQuestion(i)}>Edit</AdminButton></li>;
          })}</ol>
        </ExamCard>
        <ExamCard><h2 className="screen-264-1139-p-12">Submit {assessmentName}?</h2>
          <p className="screen-264-1139-p-14">Your responses will be recorded for this session. You cannot edit them after submitting.</p>
          <label className="student-exam-confirm"><input type="checkbox" checked={confirmed} onChange={event=>setConfirmed(event.target.checked)}/>
            I have reviewed my answers and am ready to submit.</label>
          <div className="student-exam-buttons"><AdminButton tone="primary" onClick={()=>goToQuestion(index)}>Keep reviewing</AdminButton>
            <AdminButton tone="primary" disabled={!confirmed || !remaining} onClick={submit}>Submit now ✓</AdminButton></div>
        </ExamCard>
      </div>
    </> : <>
      <div className="student-exam-column"><ExamCard>
      <div className="screen-264-1139-card-heading">
        <p className="screen-264-1139-p-11">{questionTypes[question.kind]?.toUpperCase()} · {points} {points===1 ? "POINT" : "POINTS"}</p>
        <h2 className="screen-264-1139-p-12" ref={heading} tabIndex={-1}>Question {index+1}</h2>
      </div>
      <fieldset className="screen-264-1139-answer-choices student-exam-choices">
        <legend className="screen-264-1139-p-13">{question.prompt}</legend>
        <p className="screen-264-1139-p-14">{question.kind==="multiple" ? "Select all that apply." : question.kind==="text" ? "Enter your answer." : "Select one answer."}</p>
        {question.kind==="text" ? <AdminField label="Your answer" value={value} onChange={event=>respond(event.target.value)}/> :
          question.options.map((option,i)=>{
            const selected=Array.isArray(value) ? value.includes(option.value) : value===option.value;
            return <label key={option.value} className={"screen-264-1139-answer-choice"+(selected ? "-2" : "")}>
              <input name={"response-"+question.id} type={question.kind==="multiple" ? "checkbox" : "radio"} checked={selected}
                onChange={event=>respond(Array.isArray(value) ? event.target.checked ? [...value,option.value] : value.filter(choice=>choice!==option.value) : option.value)}/>
              <span className="screen-264-1139-p-15">{assessmentChoices[i]}</span>
              <span className={selected ? "screen-264-1139-p-17" : "screen-264-1139-p-16"}>{option.label}</span>
            </label>;
          })}
      </fieldset>
      <button type="button" className="student-exam-back" aria-pressed={Boolean(flags[question.id])}
        onClick={()=>setFlags(previous=>({...previous,[question.id]:!previous[question.id]}))}>⚐ {flags[question.id] ? "Remove flag" : "Flag for review"}</button>
      </ExamCard>
      <div className="student-exam-feedback" role="status"><span aria-hidden="true">✓</span><div>
        <strong>{answered ? "Answer saved" : "Select an answer"}</strong>
        <p>{answeredCount} of {questions.length} questions answered</p>
      </div></div></div>
      <div className="student-exam-column">{summary}
        <div className="student-exam-buttons">
          {index>0 && <AdminButton tone="plain" onClick={()=>goToQuestion(index-1)}>Previous</AdminButton>}
          <AdminButton tone="primary" disabled={!remaining} onClick={()=>{
            if(Date.now()>=deadline)submit();
            else if(index===questions.length-1)setReview(true);
            else goToQuestion(index+1);
          }}>{index===questions.length-1 ? "Review answers" : "Next question"}</AdminButton>
        </div>
      </div>
    </>}
  </ExamPage>;
}

function MaterialViewer({file,defaultOpen=false,alwaysOpen=false,showFilename=false}) {
  const [open,setOpen]=React.useState(defaultOpen);
  const [url,setUrl]=React.useState("");
  React.useEffect(()=>{
    const next=URL.createObjectURL(file);
    setUrl(next);
    return ()=>URL.revokeObjectURL(next);
  },[file]);
  return <div className="spec-form">
    {showFilename && <p className="material-filename">{file.name}</p>}
    <div className="material-actions">
      {!alwaysOpen && <AdminButton tone={open ? "plain" : "primary"} aria-label={(open ? "Close " : "View ")+file.name}
        aria-expanded={open} onClick={()=>setOpen(value=>!value)}>{open ? "Close PDF" : "View PDF"}</AdminButton>}
      {url && <a className="admin-button plain" href={url} download={file.name} aria-label={"Download "+file.name}>Download PDF</a>}
    </div>
    {(alwaysOpen || open) && url && <iframe className="student-material-viewer" title={file.name} src={url+"#toolbar=0"}/>}
  </div>;
}
const demoReading = {
  "Network Fundamentals":["A network connects devices so they can exchange information.","Switches forward frames within a network. Routers forward packets between networks."],
  "OSI Model Quick Guide":["The layers are Physical, Data Link, Network, Transport, Session, Presentation,","and Application. The Network layer handles logical addressing and routing."],
  "Functions and Their Graphs":["A function assigns each input exactly one output.","For f[x] = 2x + 3, f[4] = 11. What is f[0]?"],
  "Trigonometric Identities Guide":["The Pythagorean identity is sin^2 x + cos^2 x = 1.","Divide both sides by cos^2 x to derive the secant identity."],
  "Conic Sections Practice":["Identify the curve described by [x - 2]^2 + [y + 3]^2 = 16.","Find its center and radius."]
};
function demoHandout(title) {
  const stream="BT /F1 20 Tf 54 735 Td ("+title+") Tj /F1 12 Tf 0 -28 Td (PAEZ Hub demo workspace) Tj "+
    demoReading[title].map(line=>"0 -23 Td ("+line+") Tj").join(" ")+" ET\n";
  const objects=[
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    "<< /Length "+stream.length+" >>\nstream\n"+stream+"endstream"
  ];
  let pdf="%PDF-1.4\n";
  const offsets=objects.map((object,index)=>{
    const offset=pdf.length;
    pdf+=(index+1)+" 0 obj\n"+object+"\nendobj\n";
    return String(offset).padStart(10,"0")+" 00000 n \n";
  });
  const xref=pdf.length;
  pdf+="xref\n0 6\n0000000000 65535 f \n"+offsets.join("")+"trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n"+xref+"\n%%EOF\n";
  return new File([pdf],title+".pdf",{type:"application/pdf"});
}
const postedDate = value=>new Intl.DateTimeFormat("en-PH",{dateStyle:"medium",timeZone:"Asia/Manila"}).format(value);
function StudentHero({label,title,description,action,actionLabel}) {
  return <div className="student-hero-inner">
    <div><AdminLabel>{label}</AdminLabel><h2>{title}</h2>{description && <p>{description}</p>}</div>
    <button className="portal-cta portal-cta-on-dark" type="button" onClick={action}>{actionLabel} ›</button>
  </div>;
}
function StudentClassIdentity({entry}) {
  return <>
    <span className="screen-264-398-icon-badge" aria-hidden="true">{entry[0]}</span>
    <span className="student-class-identity">
      <small>{[entry[2],entry[5].grade].filter(Boolean).join(" · ")}</small>
      <strong>{entry[1]}</strong>
      {entry[5].faculty && <small>{entry[5].faculty}</small>}
    </span>
  </>;
}
function StudentMaterials({catalog,materials,onOpen}) {
  return materials.length ? <div className="student-material-list">{materials.map(item=><button type="button"
    className="student-material-row" key={JSON.stringify([item.subject,item.title])} onClick={()=>onOpen(item)}>
    <span><strong>{item.title}</strong>
      <small>{[catalog[item.subject]?.[1],item.files.length+(item.files.length===1 ? " PDF" : " PDFs")].filter(Boolean).join(" · ")}</small>
    </span><span aria-hidden="true">›</span>
  </button>)}</div> : <EmptyState kind="reading"/>;
}
function StudentSchoolwork({catalog,classes,assessments,materials,results,locks,clock,onOpen,onMaterial,attempt,reading=true}) {
  const visibleMaterials=materials.filter(item=>classes.includes(item.subject) && item.visible && item.files?.length);
  const visibleAssessments=assessments.filter(item=>classes.includes(item.subject) && item.state==="Published");
  return <div className="student-work-grid">
    {reading && <AdminCard className="student-work-panel">
      <AdminLabel>Today's reading</AdminLabel><h2 id="class-study-modules" tabIndex={-1}>Study Modules</h2>
      <StudentMaterials catalog={catalog} materials={visibleMaterials} onOpen={onMaterial}/>
    </AdminCard>}
    <AdminCard className="student-work-panel">
      <AdminLabel>Quizzes &amp; exams</AdminLabel><h2>Assessments</h2>
      {!visibleAssessments.length && <EmptyState kind="tasks"/>}
      {visibleAssessments.map(item=>{
        const closing=assessmentClosing(item);
        const result=results[item.id];
        const unlocked=locks[item.id]?.unlockedAt;
        const status=result ? "Submitted" : attempt?.id===item.id ? "In Progress" :
          unlocked ? "Unlocked" : locks[item.id] ? "Locked" : clock>=closing ? "Closed" :
            clock<scheduleTime(item.start) || classLifecycle(catalog[item.subject],clock)!=="Active" ? "Locked" : "Open";
        const points=item.questions.reduce((total,question)=>total+assessmentPoints(item,question),0);
        return <article className="student-work-item" key={item.id}>
          <h3>{item.title}</h3>
          <p>{item.type} · {item.asynchronous ? item.minutes+" mins" : "Class session"} · {item.questions.length} {item.questions.length===1 ? "question" : "questions"} · {points} pts</p>
          <div className="material-actions"><div><p>Starts {timestamp(scheduleTime(item.start))} PHT</p><p>Ends {timestamp(scheduleTime(item.end))} PHT</p></div><span className="admin-pill">{status}</span></div>
          <AdminButton tone={result ? "plain" : "primary"} onClick={()=>onOpen(item)}>
            {result ? scoreReleaseTime(item,result)<=clock ? "View score" : "View submission" : unlocked ? "Resume assessment" : "View instructions"}
          </AdminButton>
        </article>;
      })}
    </AdminCard>
  </div>;
}
function assessmentClosing(item) {
  return item.closedAt ?? scheduleTime(item.end);
}
function AssessmentAccess({item,token,onStart,onClose,samplePin,unavailable,clock,lock}) {
  const [error,setError]=React.useState("");
  const [kind,setKind]=React.useState(token ? "makeup" : "pin");
  const canUsePin=clock>=scheduleTime(item.start) && clock<assessmentClosing(item);
  const canEnterCode=!unavailable && !lock && (kind==="makeup" || canUsePin);
  const accessField=(method,label)=><form className="spec-form" key={method} onSubmit={event=>{
        event.preventDefault();
        const code=new FormData(event.currentTarget).get("code");
        if(!onStart(code,method))setError("Enter an active "+label.toLowerCase()+" issued for this assessment.");
      }}>
        {method==="pin" && samplePin && <p>Demo session PIN · <strong>{samplePin}</strong></p>}
        <AdminField label={label} name="code" inputMode="numeric" pattern="[0-9]{4}" maxLength={4}
          defaultValue={method==="makeup" ? token : ""} autoComplete="off" required/>
        {error && <p className="assessment-error" role="alert">{error}</p>}
        <div className="admin-buttons">
          <AdminButton tone="plain" onClick={onClose}>Cancel</AdminButton>
          <AdminButton tone="primary" type="submit">{method==="makeup" ? "Enter" : "Start assessment"}</AdminButton>
        </div>
      </form>;
  return <section className="spec-form">
    <PortalDetails compact rows={[["Scheduled start",timestamp(scheduleTime(item.start))+" PHT"],["Scheduled end",timestamp(scheduleTime(item.end))+" PHT"]]}/>
    {item.instructions && <p className="assessment-instructions">{item.instructions}</p>}
    {unavailable ? <p>This class is read-only.</p> : lock ?
      !lock.unlockedAt && <p role="status">Your attempt was locked after the assessment tab was hidden three times. Ask your teacher to unlock it.</p> : <>
      <p>Keep the assessment tab visible. The app records when the tab is hidden and locks your attempt after three events.</p>
      <SpecTabs tabs={["Session PIN","Exemption token"]} active={kind==="pin" ? "Session PIN" : "Exemption token"}
        onChange={label=>{setKind(label==="Session PIN" ? "pin" : "makeup");setError("");}}/>
      {kind==="makeup" ? accessField("makeup","Exemption token") : canUsePin ? accessField("pin","Session PIN") :
        <p>The session PIN works during the scheduled assessment window.</p>}
    </>}
    {!canEnterCode && <>
      {error && <p className="assessment-error" role="alert">{error}</p>}
      <div className="admin-buttons">
        <AdminButton tone="plain" onClick={onClose}>Cancel</AdminButton>
        {!unavailable && lock?.unlockedAt && <AdminButton tone="primary"
          onClick={()=>{if(!onStart("","resume"))setError("This attempt is no longer available.");}}>Resume assessment</AdminButton>}
      </div>
    </>}
  </section>;
}

function ActivityLog({logs}) {
  const [filter,setFilter]=React.useState({search:"",role:"",environment:"",from:"",to:""});
  const update=(field,value)=>setFilter(previous=>({...previous,[field]:value}));
  const visible=logs.filter(item=>(!filter.role || item.role===filter.role) && (!filter.environment || item.environment===filter.environment) &&
    (!filter.from || item.time>=scheduleTime(filter.from+"T00:00")) && (!filter.to || item.time<scheduleTime(filter.to+"T00:00")+dayMs) &&
    [item.name,item.action,item.detail].join(" ").toLowerCase().includes(filter.search.trim().toLowerCase()));
  return <AdminCard className="superadmin-activity">
    <div className="superadmin-section-heading">
      <h2>Activity log</h2>
      <span className="admin-pill" role="status">{visible.length} {visible.length===1 ? "event" : "events"}</span>
    </div>
    <div className="spec-filter">
      <AdminField label="Search activity" type="search" placeholder="Name, action, or target" value={filter.search} onChange={event=>update("search",event.target.value)}/>
      <AdminField label="Role"><select value={filter.role} onChange={event=>update("role",event.target.value)}><option value="">All</option>{["Student","Admin","Superadmin","System"].map(role=><option key={role}>{role}</option>)}</select></AdminField>
      <AdminField label="Environment"><select value={filter.environment} onChange={event=>update("environment",event.target.value)}>
        <option value="">All</option>
        {[...new Set(logs.map(item=>item.environment).filter(Boolean))].map(environment=><option key={environment}>{environment}</option>)}
      </select></AdminField>
      <AdminField label="From date" type="date" value={filter.from} onChange={event=>update("from",event.target.value)}/>
      <AdminField label="To date" type="date" value={filter.to} onChange={event=>update("to",event.target.value)}/>
    </div>
    <SpecTable headers={["Timestamp (PHT)","User and role","Action","Environment"]} rows={visible.map(item=>[item.id,timestamp(item.time),<>{item.name} <span className="admin-pill">{item.role}</span></>,item.action+(item.detail ? " · "+item.detail : ""),item.environment])} empty={logs.length ? "No activity matches these filters." : <EmptyState kind="audit"/>}/>
  </AdminCard>;
}

function SpecTable({headers,rows,empty}) {
  if(!rows.length)return typeof empty==="string" ? <p>{empty}</p> : empty;
  return <div className="admin-record-scroll" tabIndex={0} role="region" aria-label={headers.join(", ")}><table className="admin-table spec-table">
    <thead><tr>{headers.map(header=><th key={header} scope="col">{header}</th>)}</tr></thead>
    <tbody>{rows.map(([key,...cells])=><tr key={key}>{cells.map((value,index)=>index===0 ? <th key={index} scope="row">{value}</th> : <td key={index}>{value}</td>)}</tr>)}</tbody>
  </table></div>;
}
function SpecTabs({tabs,active,onChange}) {
  return <div className="admin-tabs">{tabs.map(tab=><AdminButton key={tab} tone={active===tab ? "primary" : "soft"} aria-pressed={active===tab} onClick={()=>onChange(tab)}>{tab}</AdminButton>)}</div>;
}
function SpecDialog({open,onClose,title,children}) {
  const ref=React.useRef(null);
  const titleId=React.useId();
  React.useEffect(()=>{
    const dialog=ref.current;
    if(open && !dialog.open)dialog.showModal();
    if(!open && dialog.open)dialog.close();
  },[open]);
  return <dialog className="admin-dialog superadmin-modal" ref={ref} aria-labelledby={titleId} onCancel={event=>{event.preventDefault();onClose();}}>
    {open && <><h2 id={titleId}>{title}</h2>{children}</>}
  </dialog>;
}

const studentClassFilters = [
  ["grade","Grade level",entry=>entry[5].grade],
  ["strand","Strand",entry=>normalizeStrand(entry[5].strand)],
  ["subject","Subject",entry=>entry[1]],
  ["section","Section",entry=>entry[2]]
];

function PeopleDirectory({accounts,setAccounts,actor,verifyActor,log,clock,catalog,memberships}) {
  const tabs=["All users","Staff","Students","Suspended","Deleted"];
  const [filter,setFilter]=React.useState(tabs[0]);
  const [pending,setPending]=React.useState(null);
  const [error,setError]=React.useState("");
  const [busy,setBusy]=React.useState(false);
  const [classFilters,setClassFilters]=React.useState({});
  const [studentSearch,setStudentSearch]=React.useState("");
  const query=studentSearch.trim().toLowerCase();
  const directoryClasses=catalog.map((entry,index)=>({entry,index})).filter(({entry})=>["Active","Archived"].includes(classLifecycle(entry,clock)));
  const hasClassFilters=studentClassFilters.some(([key])=>classFilters[key]);
  const matchingClasses=new Set(directoryClasses.filter(({entry})=>studentClassFilters.every(([key,,read])=>!classFilters[key] || read(entry)===classFilters[key])).map(({index})=>index));
  const entries=Object.entries(accounts).filter(([,item])=>!item.purged && (!item.deletedAt || clock-item.deletedAt<30*dayMs));
  const visible=entries.filter(([email,item])=>filter==="Deleted" ? Boolean(item.deletedAt) :
    !item.deletedAt && (filter==="All users" || (filter==="Staff" && item.role!=="Student") || (filter==="Suspended" && item.suspended) ||
      (filter==="Students" && item.role==="Student" && [item.name,email].join(" ").toLowerCase().includes(query) &&
        (!hasClassFilters || memberships[email]?.some(index=>matchingClasses.has(index))))));
  function select(email,action) {
    setError("");
    setPending({email,action});
  }
  async function apply(event) {
    event.preventDefault();
    if(!pending || busy)return;
    const {email,action}=pending, account=accounts[email];
    if(!account || email===actor)return;
    if(action==="Demote access"){
      setBusy(true);
      try {
        if(!await verifyActor(new FormData(event.currentTarget).get("password"))) {
          setError("Enter your current password.");
          return;
        }
      } finally {setBusy(false);}
    }
    setAccounts(items=>{
      const current=items[email];
      if(!current)return items;
      const next=action==="Delete account" ? {...current,deletedAt:Date.now()} :
        action==="Restore account" ? {...current,deletedAt:null} :
        action==="Demote access" ? {...current,role:current.role==="Superadmin" ? "Admin" : "Student"} :
        {...current,suspended:action==="Suspend account"};
      return {...items,[email]:next};
    });
    log(action,action==="Demote access" ? account.name+" from "+account.role+" to "+(account.role==="Superadmin" ? "Admin" : "Student") : account.name);
    setPending(null);
  }
  return <AdminCard>
    <h2>People directory</h2>
    <SpecTabs tabs={tabs} active={filter} onChange={value=>{setFilter(value);setPending(null);}}/>
    {filter==="Students" && <div className="spec-form">
      <div className="spec-filter">
        <AdminField label="Search students" type="search" placeholder="Name or email" value={studentSearch} onChange={event=>setStudentSearch(event.target.value)}/>
        {studentClassFilters.map(([key,label,read],index)=>{
          const previous=studentClassFilters.slice(0,index);
          const options=directoryClasses.filter(({entry})=>previous.every(([parent,,readParent])=>!classFilters[parent] || readParent(entry)===classFilters[parent])).map(({entry})=>read(entry));
          return <AdminField label={label} key={key}><select value={classFilters[key] || ""} onChange={event=>setClassFilters({
            ...Object.fromEntries(previous.map(([parent])=>[parent,classFilters[parent]])),[key]:event.target.value
          })}>
            <option value="">All {label.toLowerCase()}s</option>
            {(key==="grade" ? schoolGrades : key==="strand" ? schoolStrands : [...new Set(options)].sort((a,b)=>a.localeCompare(b))).map(option=><option key={option}>{option}</option>)}
          </select></AdminField>;
        })}
      </div>
      <div className="admin-buttons">
        <p role="status">{visible.length} {visible.length===1 ? "student" : "students"}</p>
        {(hasClassFilters || studentSearch) && <AdminButton tone="plain" onClick={()=>{setClassFilters({});setStudentSearch("");}}>Clear filters</AdminButton>}
      </div>
    </div>}
    <SpecDialog open={Boolean(pending)} onClose={()=>!busy && setPending(null)} title={pending?.action}>
      {pending && <form aria-busy={busy} onSubmit={apply}><div className="superadmin-modal-card"><p>{accounts[pending.email]?.name}</p>
      {pending.action==="Demote access" && <PasswordField label="Re-enter your password" name="password" required/>}
      {pending.action==="Delete account" && <p>The account can be restored for 30 days.</p>}
      {error && <p className="assessment-error" role="alert">{error}</p>}</div>
      <div className="admin-buttons"><AdminButton disabled={busy} type="submit" tone="primary">Confirm</AdminButton><AdminButton tone="plain" disabled={busy} onClick={()=>setPending(null)}>Cancel</AdminButton></div>
      </form>}
    </SpecDialog>
    <SpecTable headers={["Full name","Email","Role","Status","Actions"]} rows={visible.map(([email,item])=>{
      const actions=item.deletedAt ? ["Restore account"] : item.role!=="Student" ? ["Demote access"] : [item.suspended?"Resume account":"Suspend account","Delete account"];
      return [email,item.name,email,item.role,item.deletedAt ? "Deleted" : item.suspended ? "Suspended" : "Active",
        email===actor ? "Current account" : <SuperadminActions label={"Actions for "+item.name} actions={actions} onSelect={action=>select(email,action)}/>];
    })} empty={["Suspended","Deleted"].includes(filter) ? <EmptyState kind="people"/> : filter==="Students" ? "No students match the selected filters." : "No accounts in this view."}/>
  </AdminCard>;
}

function csvCell(value) {
  const text=String(value);
  return '"'+(/^[\s]*[=+@-]/.test(text) ? "'" : "")+text.replaceAll('"','""')+'"';
}
function ClassArchive({catalog,setCatalog,clock,log,actor,accounts}) {
  const [view,setView]=React.useState("Active");
  const [pending,setPending]=React.useState(null);
  const visible=catalog.filter(entry=>classLifecycle(entry,clock)===view);
  function apply() {
    const {entry,action}=pending;
    const now=Date.now();
    setCatalog(items=>items.map(item=>item[3]!==entry[3] ? item : [...item.slice(0,5),
      action==="Delete class" ? {...item[5],deletedAt:now} :
      action==="Archive class" ? {...item[5],archivedAt:now,archivedBy:accounts[actor]?.name || "Superadmin"} :
      {...item[5],createdAt:now,archivedAt:null,deletedAt:null}]));
    log(action,classTitle(entry));
    setPending(null);
  }
  return <AdminCard>
    <h2>Classes and recovery archive</h2>
    <p>Classes auto-archive after 180 days. Deleted classes can be restored within 30 days.</p>
    <SpecTabs tabs={["Active","Archived","Deleted"]} active={view} onChange={value=>{setView(value);setPending(null);}}/>
    <SpecDialog open={Boolean(pending)} onClose={()=>setPending(null)} title={pending?.action}>
      <div className="superadmin-modal-card"><p>{classTitle(pending?.entry)}</p></div><div className="admin-buttons">
      <AdminButton tone="primary" onClick={apply}>Confirm</AdminButton><AdminButton tone="plain" onClick={()=>setPending(null)}>Cancel</AdminButton></div>
    </SpecDialog>
    <SpecTable headers={["Class and section","Grade and strand","Faculty","Status","Archive timing","Actions"]} empty={view==="Active" ? "No classes in this view." : <EmptyState kind="lifecycle"/>} rows={visible.map(entry=>{
      const details=entry[5];
      const timing=view==="Active" ? "Auto-archives in "+Math.ceil((details.createdAt+180*dayMs-clock)/dayMs)+" days" :
        view==="Deleted" ? "Purges in "+Math.ceil((details.deletedAt+30*dayMs-clock)/dayMs)+" days" : "Read-only";
      const actions=view==="Active" ? ["Archive class","Delete class"] : view==="Archived" ? ["Restore to active","Delete class"] : ["Restore to active"];
      return [entry[3],classTitle(entry),details.grade+" · "+normalizeStrand(details.strand),details.faculty || "Faculty",view,timing,
        <SuperadminActions label={"Actions for "+classTitle(entry)} actions={actions} onSelect={action=>setPending({entry,action})}/>];
    })}/>
  </AdminCard>;
}

function InfrastructureSettings({hub,sync,materials,backup,onBackup}) {
  const bytes=materials.reduce((total,item)=>total+(item.files || []).reduce((sum,file)=>sum+file.size,0),0)+(sync.storage?.recordsBytes ?? 0);
  const mb=(Number.isFinite(bytes) ? bytes : 0)/1000000;
  return <>
    <div className="admin-grid">
      <AdminCard><h2>Storage monitor</h2>
        <p>{mb.toFixed(2)} MB tracked in this workspace</p>
        {hub?.cloudCapacityMB ? <>
          <p>Cloud Vault capacity · {hub.cloudCapacityMB.toLocaleString("en-PH")} MB</p>
          <progress aria-label="Cloud Vault storage used" max={hub.cloudCapacityMB} value={mb}/>
        </> : <p>Cloud Vault capacity unavailable</p>}
        <p>{sync.storage?.freeGB != null ? sync.storage.freeGB+" GB free as of "+timestamp(sync.lastSyncedAt)+" PHT" : "No Hub storage snapshot available"}</p>
      </AdminCard>
      <AdminCard><div className="superadmin-section-heading"><h2>Backups</h2><SuperadminActions label="Backup actions" actions={["Run preview backup"]} onSelect={onBackup}/></div>
        {backup ? <p>Success · {timestamp(backup.time)} PHT · {backup.count} records</p> : <p>Pending first backup</p>}
      </AdminCard>
    </div>
    <AdminCard><h2>System diagnostics</h2>
      {hub?.diagnostics?.length ? <PortalDetails rows={hub.diagnostics}/> : <p>No diagnostics snapshot available.</p>}
    </AdminCard>
  </>;
}
function SupportDesk({reports,setReports,log,actor,accounts,initialReport}) {
  const tabs=["Reported bugs","Submitted feedback"];
  const [tab,setTab]=React.useState(()=>reports.find(item=>item.id===initialReport)?.kind==="Feedback" ? tabs[1] : tabs[0]);
  const [status,setStatus]=React.useState("");
  const [selected,setSelected]=React.useState(initialReport);
  const visible=reports.filter(item=>(tab===tabs[1])===(item.kind==="Feedback") && (!status || tab===tabs[1] || item.status===status));
  const ticket=reports.find(item=>item.id===selected);
  const update=(id,changes)=>setReports(items=>items.map(item=>item.id===id ? {...item,...changes} : item));
  return <AdminCard><h2>Support and feedback</h2>
    <SpecTabs tabs={tabs} active={tab} onChange={value=>{setTab(value);setSelected(null);}}/>
    {tab===tabs[0] && <AdminField label="Status filter"><select value={status} onChange={event=>setStatus(event.target.value)}><option value="">All statuses</option>{["Open","In Progress","Resolved"].map(value=><option key={value}>{value}</option>)}</select></AdminField>}
    <SpecDialog open={Boolean(ticket)} onClose={()=>setSelected(null)} title={ticket?.summary}>
      {ticket && <form onSubmit={event=>{
        event.preventDefault();update(ticket.id,{notes:new FormData(event.currentTarget).get("notes")});log("Updated issue notes",ticket.summary);
      }} key={ticket.id}>
        <div className="superadmin-modal-card"><p>{ticket.description}</p><p>{ticket.device}</p>
          {tab===tabs[0] && <AdminField label="Resolution notes"><textarea name="notes" maxLength={500} defaultValue={ticket.notes}/></AdminField>}
        </div>
        <div className="admin-buttons">
          {tab===tabs[0] && <AdminButton type="submit" tone="primary">Save notes</AdminButton>}
          <AdminButton tone="plain" onClick={()=>setSelected(null)}>Close details</AdminButton>
        </div>
      </form>}
    </SpecDialog>
    <SpecTable headers={tab===tabs[0] ? ["Ticket","Reporter","Environment","Summary","Submitted","Status","Actions"] : ["Feedback","Role","Section","Rating","Comment","Submitted","Actions"]}
      rows={visible.map(item=>tab===tabs[0] ?
        [item.id,"BUG-"+String(item.number).padStart(3,"0"),item.reporter+" · "+item.role,item.environment,item.summary,timestamp(item.time),item.status,
          <SuperadminActions label={"Actions for "+item.summary} actions={["View details",...["Open","In Progress","Resolved"].filter(value=>value!==item.status).map(value=>"Set to "+value)]} onSelect={action=>{
            if(action==="View details")setSelected(item.id);
            else {
              const status=action.slice(7);
              const change={status,time:Date.now(),by:accounts[actor]?.name || "Superadmin"};
              update(item.id,{status,statusUpdates:[...(item.statusUpdates || []),change]});
              log("Updated issue status",item.summary);
            }
          }}/>] :
        [item.id,item.summary,item.role,item.section || "—",item.rating ? item.rating+" / 5" : "—",item.description,timestamp(item.time),
          <SuperadminActions label={"Actions for "+item.summary} actions={["View details"]} onSelect={()=>setSelected(item.id)}/>])}
      empty={<EmptyState kind="support"/>}/>
  </AdminCard>;
}
