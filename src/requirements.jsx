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
  if (assessment.serverAssessment) {
  return result.scoreReleased ? result.submittedAt : Infinity;
}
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
    if (details.id) {
    return details.archivedAt ? "Archived" : "Active";
  }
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
}const AccessCodeScheduleFields = React.memo(function AccessCodeScheduleFields() {
  const [minimum] = React.useState(() => manilaDateTime());

  return <>
    <AdminField
      label="Start date and time (PHT)"
      name="start"
      type="datetime-local"
      min={minimum}
      required
    />
    <AdminField
      label="End date and time (PHT)"
      name="end"
      type="datetime-local"
      min={minimum}
      required
    />
  </>;
});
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
const [fields,setFields]=React.useState({
  first:"",middle:"",last:"",suffix:"",sex:"",birthdate:"",
  email:invite?.email || "",password:"",confirm:"",
  sectionId:"",
});
  const [recovery,setRecovery]=React.useState(()=>securityQuestions.slice(0,3).map(()=>({question:"",answer:""})));
  const [touched,setTouched]=React.useState({});
  const [submitTried,setSubmitTried]=React.useState(false);
  const [reviewed,setReviewed]=React.useState(false);
  const [accepted,setAccepted]=React.useState(false);
  const [error,setError]=React.useState("");
  const [busy,setBusy]=React.useState(false);
  const terms=React.useRef(null);
    const [sectionOptions, setSectionOptions] = React.useState([]);
  const [sectionLoading, setSectionLoading] = React.useState(!invite);
  const [sectionError, setSectionError] = React.useState("");
  const [sectionReload, setSectionReload] = React.useState(0);

  React.useEffect(() => {
    if (invite) {
      setSectionLoading(false);
      return;
    }

    const controller = new AbortController();
    let active = true;

    async function loadSections() {
      setSectionLoading(true);
      setSectionError("");
      setSectionOptions([]);

      try {
        const response = await fetch("/api/sections/options", {
          cache: "no-store",
          signal: controller.signal,
        });
        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.error || "Could not load official sections."
          );
        }

        if (!Array.isArray(result.options)) {
          throw new Error("The server returned invalid section choices.");
        }

        if (active) setSectionOptions(result.options);
      } catch (error) {
        if (active) {
          setSectionError(
            error.message || "Could not connect to the server."
          );
        }
      } finally {
        if (active) setSectionLoading(false);
      }
    }

    loadSections();

    return () => {
      active = false;
      controller.abort();
    };
  }, [Boolean(invite), sectionReload]);

  const selectedSection = sectionOptions.find(
    item => item.section_id === fields.sectionId
  );
    function signupBirthdateError(value) {
    const today = todayInManila();

    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return "Enter a valid date of birth.";
    }

    const [year, month, day] = value.split("-").map(Number);
    const parsed = new Date(Date.UTC(year, month - 1, day));

    if (
      parsed.getUTCFullYear() !== year ||
      parsed.getUTCMonth() !== month - 1 ||
      parsed.getUTCDate() !== day ||
      value > today
    ) {
      return "Enter a valid date of birth.";
    }

    // Staff invitations keep their existing birthdate rules.
    if (invite) return "";

    const [todayYear, todayMonth, todayDay] =
      today.split("-").map(Number);

    let age = todayYear - year;

    if (
      todayMonth < month ||
      (todayMonth === month && todayDay < day)
    ) {
      age--;
    }

    return age >= 16 && age < 60
      ? ""
      : "Students must be at least 16 years old and younger than 60.";
  }
  const errors={
    first:personNamePattern.test(fields.first.trim()) ? "" : "Enter 1–99 letters. Spaces and hyphens are allowed.",
    middle:!fields.middle || /^[A-Za-zÑñ]{1,2}$/.test(fields.middle) ? "" : "Enter one or two letters.",
    last:personNamePattern.test(fields.last.trim()) ? "" : "Enter 1–99 letters. Spaces and hyphens are allowed.",
    sex:fields.sex ? "" : "Choose your gender.",
    birthdate: signupBirthdateError(fields.birthdate),
        sectionId: invite
      ? ""
      : sectionLoading
        ? "Loading official sections..."
        : sectionError ||
          (!selectedSection ? "Choose your official section." : ""),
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
  function field(key, label, props = {}) {
    const warning = (submitTried || touched[key]) && errors[key];
    const Input = props.type === "password"
      ? PasswordField
      : AdminField;

    return (
      <div className="spec-form-field">
        <Input
          label={label}
          {...props}
          value={fields[key]}
          onBlur={() =>
            setTouched(previous => ({ ...previous, [key]: true }))
          }
          onChange={event => {
            let value = event.target.value;

            if (["first", "middle", "last"].includes(key)) {
              value = value.replace(
                /^(\s*)(\p{L})/u,
                (_, spaces, letter) =>
                  spaces + letter.toLocaleUpperCase()
              );
            }

            setFields(previous => ({
              ...previous,
              [key]: value,
            }));
          }}
          aria-invalid={warning ? true : undefined}
          aria-describedby={
            warning ? "signup-error-" + key : undefined
          }
        />

        {warning && (
          <small
            id={"signup-error-" + key}
            className="assessment-error"
          >
            {warning}
          </small>
        )}
      </div>
    );
  }
  function updateRecovery(index, change) {
    const next = { ...change };

    if (typeof next.answer === "string") {
      next.answer = next.answer.replace(
        /^(\s*)(\p{L})/u,
        (_, spaces, letter) =>
          spaces + letter.toLocaleUpperCase()
      );
    }

    setRecovery(previous =>
      previous.map((item, i) =>
        i === index ? { ...item, ...next } : item
      )
    );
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
            {!invite && (
        <fieldset className="spec-form">
          <legend>Official section</legend>

          {sectionLoading && (
            <p role="status">Loading official sections...</p>
          )}

          {sectionError && (
            <p className="assessment-error" role="alert">
              {sectionError}
            </p>
          )}

          <AdminField label="Section">
            <select
              name="sectionId"
              value={selectedSection ? fields.sectionId : ""}
              required
              disabled={busy || sectionLoading}
              onChange={event => {
                const sectionId = event.target.value;
                setFields(current => ({ ...current, sectionId }));
              }}
            >
              <option value="">Choose your official section</option>
              {sectionOptions.map(item => (
                <option key={item.section_id} value={item.section_id}>
                  {item.grade} · {item.strand} · {item.section}
                </option>
              ))}
            </select>
          </AdminField>

          {selectedSection && (
            <>
              <p>Grade level: <strong>{selectedSection.grade}</strong></p>
              <p>Strand: <strong>{selectedSection.strand}</strong></p>
              <p>
                Class Adviser:{" "}
                <strong>
                  {selectedSection.adviser_name || "Assigned adviser"}
                </strong>
              </p>
              <p>
                Your section membership will be Pending verification.
                Follow up with your Class Adviser for approval.
              </p>
            </>
          )}

          {!sectionLoading && !sectionError &&
            !sectionOptions.length && (
              <p>
                No official sections are available yet.
                Contact your school administrator.
              </p>
            )}

          <AdminButton
            tone="plain"
            disabled={busy || sectionLoading}
            onClick={() => setSectionReload(value => value + 1)}
          >
            Reload sections
          </AdminButton>

          {submitTried && errors.sectionId && (
            <small className="assessment-error">
              {errors.sectionId}
            </small>
          )}
        </fieldset>
      )}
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
return <form
  className="spec-form account-settings-form"
  aria-busy={busy}
  onSubmit={async event => {
    event.preventDefault();
    if (busy) return;

    const values = Object.fromEntries(new FormData(event.currentTarget));
    setError("");
    setBusy(true);

    try {
      if (edit) {
        const next = accountProfile(values);

        if (!personNamePattern.test(next.first) ||
            !personNamePattern.test(next.last) ||
            (next.middle && !/^[\p{L}]{1,2}$/u.test(next.middle)) ||
            next.birthdate > todayInManila()) {
          setError("Check your name and date of birth.");
          return;
        }

        return await onSave({
          name: profileName(next),
          profile: next,
        });
      }

      if (security) {
        if (!questions) {
          const verification = await verify(current);

          if (!verification) {
            setError("Your current password is incorrect.");
            return;
          }

          const savedQuestions = Array.isArray(verification.questions)
            ? verification.questions
            : (account.recovery || []).map(item => item.question);

          setQuestions(Array.from(
            {length: 3},
            (_, index) => savedQuestions[index] || ""
          ));
          return;
        }

        if (questions.some(question =>
          !securityQuestions.includes(question)
        ) || new Set(questions).size !== 3) {
          setError("Choose three different security questions.");
          return;
        }

        const recoveryAnswers = questions.map((question, index) => ({
          question,
          answer: normalizeRecovery(
            String(values["answer-" + index] || "")
          ),
        }));

        if (recoveryAnswers.some(item =>
          item.answer && !recoveryPattern.test(item.answer)
        )) {
          setError("Use letters and spaces for each new answer.");
          return;
        }

        return await onSave({
          currentPassword: current,
          recoveryAnswers,
        });
      }

      if (!passwordRules.every(([, test]) => test(password))) {
        setError("Meet all password requirements.");
        return;
      }

      if (password !== values.confirm) {
        setError("The passwords must match.");
        return;
      }

      return await onSave({
        currentPassword: current,
        newPassword: password,
      });
    } catch (error) {
      setError(error.message || "The changes could not be saved. Try again.");
    } finally {
      setBusy(false);
    }
  }}
>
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
          placeholder="Leave blank to keep an answer already saved for this question"/>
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

function AccountRecovery({ role, onCancel }) {
  const [email, setEmail] = React.useState("");
  const [questions, setQuestions] = React.useState(null);
  const [answers, setAnswers] = React.useState(["", "", ""]);
  const [password, setPassword] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [error, setError] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  async function submit(event) {
    event.preventDefault();
    if (busy) return;

    setError("");
    setMessage("");
    setBusy(true);

    try {
      if (!questions) {
        const response = await fetch("/api/auth/recovery-questions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim() }),
        });

        const data = await response.json();

        if (!response.ok) {
          setError(data.error || "Recovery is unavailable.");
          return;
        }

        setQuestions(data.questions);
        return;
      }

      if (!passwordRules.every(([, test]) => test(password))) {
        setError("Meet all password requirements.");
        return;
      }

      if (password !== confirm) {
        setError("The passwords must match.");
        return;
      }

      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          answers,
          newPassword: password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Password reset failed.");
        return;
      }

      setAnswers(["", "", ""]);
      setPassword("");
      setConfirm("");
      setMessage("Password reset successful. Return to sign in.");
    } catch {
      setError("Recovery is unavailable. Check that both servers are running.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="spec-form spec-dialog-body" onSubmit={submit}>
      <h2>Reset password</h2>

      {message ? (
        <p role="status">{message}</p>
      ) : !questions ? (
        <>
          <p>For this local test, use your security questions.</p>
          <AdminField
            label={emailLabel(role)}
            type="email"
            placeholder="name@gmail.com"
            value={email}
            onChange={event => setEmail(event.target.value)}
            required
          />
        </>
      ) : (
        <>
          {questions.map((question, index) => (
            <PasswordField
              key={question}
              label={question}
              value={answers[index]}
              onChange={event => {
                const value = event.target.value;
                setAnswers(previous =>
                  previous.map((answer, i) => i === index ? value : answer)
                );
              }}
              maxLength={99}
              required
            />
          ))}

          <PasswordField
            label="New password"
            autoComplete="new-password"
            value={password}
            onChange={event => setPassword(event.target.value)}
            required
          />
          <PasswordChecklist value={password} />

          <PasswordField
            label="Confirm password"
            autoComplete="new-password"
            value={confirm}
            onChange={event => setConfirm(event.target.value)}
            required
          />
        </>
      )}

      {error && <p className="assessment-error" role="alert">{error}</p>}

      <div className="admin-buttons">
        <AdminButton tone="admin-back" disabled={busy} onClick={onCancel}>
          Back to sign-in
        </AdminButton>

        {!message && (
          <AdminButton type="submit" tone="primary" disabled={busy}>
            {questions ? "Reset password" : "Continue"}
          </AdminButton>
        )}
      </div>
    </form>
  );
}
function normalizeSupportReport(report) {
  const parseTime = value => typeof value === "string"
    ? Date.parse(value.replace(" ", "T") + "+08:00")
    : null;

  return {
    id: report.id,
    number: Number(report.report_number),
    reporter: [report.first_name, report.last_name]
      .filter(Boolean).join(" ") || report.reporter_email,
    reporterKey: report.reporter_email,
    role: report.reporter_role,
    section: report.section || "",
    kind: report.kind,
    summary: report.summary,
    description: report.description,
    rating: report.rating === null ? "" : Number(report.rating),
    device: report.device,
    environment: report.environment,
    time: parseTime(report.submitted_at),
    updatedAt: parseTime(report.updated_at),
    status: report.status,
    notes: report.notes || "",
    statusUpdates: (report.updates || [])
      .filter(update => update.change_type === "status")
      .map(update => ({
        status: update.new_value,
        time: parseTime(update.changed_at),
        by: [update.first_name, update.last_name]
          .filter(Boolean).join(" ") || update.editor_email,
      })),
  };
}

function IssueForm({onClose, onSubmit}) {
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  return <form className="spec-form" aria-busy={busy}
    onSubmit={async event => {
      event.preventDefault();
      if (busy) return;

      const data = new FormData(event.currentTarget);
      const summary = String(data.get("summary") || "").trim();
      const description = String(data.get("description") || "").trim();

      if (!summary || !description) {
        setError("Enter a summary and description.");
        return;
      }

      setError("");
      setBusy(true);

      try {
        await onSubmit({
          kind: data.get("kind"),
          summary,
          description,
          rating: data.get("rating"),
          device: navigator.userAgent,
        });
      } catch (error) {
        setError(error.message || "Could not submit your report.");
      } finally {
        setBusy(false);
      }
    }}
  >
    <h2 className="dialog-title" id="issue-title">Report an issue</h2>

    <AdminField label="Category">
      <select name="kind">
        <option>Technical issue</option>
        <option>Assessment error</option>
        <option>Feedback</option>
      </select>
    </AdminField>

    <AdminField
      label="Summary"
      name="summary"
      maxLength={99}
      required
      pattern=".*\S.*"
    />

    <AdminField label="Description">
      <textarea name="description" maxLength={500} required/>
    </AdminField>

    <AdminField label="Usability rating (optional)">
      <select name="rating">
        <option value="">Choose a rating</option>
        {[1, 2, 3, 4, 5].map(rating =>
          <option key={rating}>{rating}</option>
        )}
      </select>
    </AdminField>

    {error && <p className="assessment-error" role="alert">{error}</p>}

    <div className="admin-buttons">
      <AdminButton tone="plain" disabled={busy} onClick={onClose}>
        Cancel
      </AdminButton>
      <AdminButton type="submit" tone="primary" disabled={busy}>
        {busy ? "Sending..." : "Send report"}
      </AdminButton>
    </div>
  </form>;
}

function AcademicDetails({ academic, email, onSave, onClose }) {
  const [grade, setGrade] = React.useState(academic?.grade || "");
  const [strand, setStrand] = React.useState(academic?.strand || "");
  const [section, setSection] = React.useState(academic?.section || "");
  const [options, setOptions] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState("");
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [reload, setReload] = React.useState(0);

  React.useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadOptions() {
      setLoading(true);
      setLoadError("");

      try {
        const response = await fetch(
          "/api/account/academic-options",
          {
            cache: "no-store",
            signal: controller.signal,
          }
        );

        const data = await response.json();

        if (!response.ok || !Array.isArray(data.options)) {
          throw new Error(
            data.error || "Could not load academic choices."
          );
        }

        if (active) setOptions(data.options);
      } catch (error) {
        if (active && error.name !== "AbortError") {
          setLoadError(
            error.message || "Could not reach the Hub."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadOptions();

    return () => {
      active = false;
      controller.abort();
    };
  }, [email, reload]);

  const grades = [...new Set(
    options.map(item => item.grade)
  )];

  const strands = [...new Set(
    options
      .filter(item => item.grade === grade)
      .map(item => item.strand)
  )];

  const sections = [...new Set(
    options
      .filter(item =>
        item.grade === grade && item.strand === strand
      )
      .map(item => item.section)
  )];

  const validSelection = options.some(item =>
    item.grade === grade &&
    item.strand === strand &&
    item.section === section
  );

  async function submit(event) {
    event.preventDefault();

    if (busy || loading || loadError) return;

    if (!validSelection) {
      setError(
        "Choose a grade, strand, and section from the official section list."
      );
      return;
    }

    setError("");
    setBusy(true);

    try {
      await onSave({
        academic: { grade, strand, section },
      });
    } catch (error) {
      setError(
        error.message || "Could not save your academic details."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      className="spec-form account-settings-form"
      aria-busy={busy || loading}
      onSubmit={submit}
    >
      <AdminField label="Gmail address" value={email} disabled />

      {loading && (
        <p role="status">Loading available sections...</p>
      )}

      {loadError && (
        <>
          <p className="assessment-error" role="alert">
            {loadError}
          </p>

          <AdminButton
            tone="plain"
            disabled={loading || busy}
            onClick={() => setReload(value => value + 1)}
          >
            Retry loading
          </AdminButton>
        </>
      )}

      <AdminField editable label="Grade level">
        <select
          name="grade"
          value={grades.includes(grade) ? grade : ""}
          disabled={loading || busy || Boolean(loadError)}
          required
          onChange={event => {
            setGrade(event.target.value);
            setStrand("");
            setSection("");
            setError("");
          }}
        >
          <option value="" disabled>Select grade</option>
          {grades.map(value => (
            <option key={value} value={value}>{value}</option>
          ))}
        </select>
      </AdminField>

      <AdminField editable label="Strand">
        <select
          name="strand"
          value={strands.includes(strand) ? strand : ""}
          disabled={
            loading || busy || Boolean(loadError) ||
            !grades.includes(grade)
          }
          required
          onChange={event => {
            setStrand(event.target.value);
            setSection("");
            setError("");
          }}
        >
          <option value="" disabled>Select strand</option>
          {strands.map(value => (
            <option key={value} value={value}>{value}</option>
          ))}
        </select>
      </AdminField>

      <AdminField editable label="Section">
        <select
          name="section"
          value={sections.includes(section) ? section : ""}
          disabled={
            loading || busy || Boolean(loadError) ||
            !strands.includes(strand)
          }
          required
          onChange={event => {
            setSection(event.target.value);
            setError("");
          }}
        >
          <option value="" disabled>Select section</option>
          {sections.map(value => (
            <option key={value} value={value}>{value}</option>
          ))}
        </select>
      </AdminField>

      {!loading && !loadError && options.length === 0 && (
        <p>
          No official sections are available yet.
          Contact your school administrator.
        </p>
      )}

      {error && (
        <p className="assessment-error" role="alert">
          {error}
        </p>
      )}

      <div className="admin-buttons">
        <AdminButton
          tone="plain"
          disabled={busy}
          onClick={onClose}
        >
          Cancel
        </AdminButton>

        <AdminButton
          type="submit"
          tone="primary"
          disabled={
            busy || loading || Boolean(loadError) ||
            !validSelection
          }
        >
          {busy ? "Saving..." : "Save changes"}
        </AdminButton>
      </div>
    </form>
  );
}

function ExemptionRequestForm({catalog,assessments,student,onCancel,onSubmit}) {
  const subjects=[...new Set(assessments.map(item=>item.subject))];
  const [subject,setSubject]=React.useState(()=>subjects.length===1 ? String(subjects[0]) : "");
  const [assessmentId,setAssessmentId]=React.useState("");
  const [file,setFile]=React.useState(null);
  const [error,setError]=React.useState("");
  const [busy, setBusy] = React.useState(false);
  const entry=subject==="" ? null : catalog[Number(subject)];
  const options=entry ? assessments.filter(item=>item.subject===Number(subject)) : [];
  const selected=options.find(item=>item.id===assessmentId);
  const academic={
    grade:student?.academic?.grade || entry?.[5].grade,
    strand:normalizeStrand(student?.academic?.strand || entry?.[5].strand),
    section:student?.academic?.section || entry?.[2]
  };
  const academicPlaceholder=subjects.length ? "Select a subject" : "—";
return <form className="spec-form spec-dialog-body exemption-request-form"
  onSubmit={async event => {
    event.preventDefault();
    if (busy) return;

    const reason = new FormData(event.currentTarget).get("reason").trim();

    if (!selected || !reason) {
      setError("Choose a subject and assessment and enter a reason.");
      return;
    }

    setBusy(true);
    setError("");

    try {
      const message = await onSubmit({
        subject: selected.subject,
        assessmentId: selected.id,
        reason,
        file,
        academic,
      });

      if (message) setError(message);
    } catch (error) {
      setError(error.message || "Could not submit the request.");
    } finally {
      setBusy(false);
    }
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
    <div className="admin-buttons">
  <AdminButton tone="plain" onClick={onCancel} disabled={busy}>
    Cancel
  </AdminButton>
  <AdminButton
    type="submit"
    tone="primary"
    disabled={busy || !assessments.length}
  >
    {busy ? "Sending..." : "Send request"}
  </AdminButton>
</div>
  </form>;
}
function CreateClassForm({classes,onCancel,onCreate,demo}) {
  const [error,setError]=React.useState("");
  const [busy,setBusy]=React.useState(false);
  const [slots,setSlots]=React.useState([0]);
  const nextSlot=React.useRef(1);
    const [availableStrands, setAvailableStrands] = React.useState([]);
  const [strandError, setStrandError] = React.useState("");
    const [officialOptions, setOfficialOptions] = React.useState([]);
  const [formGrade, setFormGrade] = React.useState("Grade 11");
  const [formStrand, setFormStrand] = React.useState("");
  const [formSection, setFormSection] = React.useState("");

  React.useEffect(() => {
    let active = true;
    const controller = new AbortController();

    async function loadStrands() {
      setStrandError("");

      if (demo) {
        setAvailableStrands(schoolStrands);
        return;
      }

      try {
        const response = await fetch("/api/sections/options", {
          cache: "no-store",
          signal: controller.signal,
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || "Could not load official sections."
          );
        }

        if (!Array.isArray(data.options)) {
          throw new Error("Invalid official section list.");
        }

        if (active) {
          setOfficialOptions(data.options);
          setAvailableStrands([
            ...new Set(data.options.map(item => item.strand)),
          ]);
        }
      } catch (error) {
        if (active && error.name !== "AbortError") {
          setStrandError(
            error.message ||
            "Could not load official sections. Check the server connection."
          );
        }
      }
    }

    loadStrands();

    return () => {
      active = false;
      controller.abort();
    };
  }, [demo]);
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
      if (demo) {
        const code = await previewCode("class", { subject, grade: values.grade });

        onCreate([initials, subject, section, code, 0, {
          grade: values.grade,
          strand: values.strand,
          description: values.description,
          schedule,
          createdAt: Date.now(),
        }]);
      } else {
        const response = await fetch("/api/classes/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            subject,
            grade: values.grade,
            strand: values.strand,
            section,
            description: values.description,
            schedule,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Class creation failed.");
        }

        const saved = data.class;

        onCreate([initials, saved.subject, saved.section, saved.class_code, 0, {
          id: saved.id,
          grade: saved.grade,
          strand: saved.strand,
          description: saved.description,
          schedule: saved.schedule,
          createdAt: Date.now(),
        }]);
      }
    } catch (error) {
      setError(
        error.message ||
        "Could not create the class. Try again while connected to the Hub."
      );
    }
    finally {setBusy(false);}
  }}>
    <h2 id="admin-dialog-title">Create class</h2>
    <AdminField label="Grade level">
      <select
        name="grade"
        value={formGrade}
        onChange={event => {
          setFormGrade(event.target.value);
          setFormStrand("");
          setFormSection("");
        }}
      >
        {schoolGrades.map(grade => (
          <option key={grade}>{grade}</option>
        ))}
      </select>
    </AdminField>
        <AdminField label="Strand">
      <select
        name="strand"
        value={formStrand}
        required
        onChange={event => {
          setFormStrand(event.target.value);
          setFormSection("");
        }}
      >
        <option value="" disabled>Select strand</option>
        {(demo
          ? availableStrands
          : [...new Set(
              officialOptions
                .filter(item => item.grade === formGrade)
                .map(item => item.strand)
            )]
        ).map(strand => (
          <option key={strand} value={strand}>{strand}</option>
        ))}
      </select>
    </AdminField>
    {strandError && <p role="alert" className="assessment-error">{strandError}</p>}
    <AdminField label="Subject name" name="subject" maxLength={99} required/>
    {demo ? (
      <AdminField
        label="Section"
        name="section"
        maxLength={40}
        required
      />
    ) : (
      <AdminField label="Official section">
        <select
          name="section"
          required
          value={formSection}
          onChange={event => setFormSection(event.target.value)}
        >
          <option value="">Choose official section</option>
          {officialOptions
            .filter(item =>
              item.grade === formGrade &&
              item.strand === formStrand
            )
            .map(item => (
              <option key={item.section_id} value={item.section}>
                {item.section}
              </option>
            ))}
        </select>
      </AdminField>
    )}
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

function AccessCodeForm({
  classes,
  assessments,
  subject,
  onCancel,
  onGenerate,
  initialKind = "pin",
  request,
  student,
}) {
  const [target, setTarget] = React.useState(subject);
  const [kind, setKind] = React.useState(initialKind);
  const [assessmentId, setAssessmentId] = React.useState(
    request?.assessmentId || ""
  );
  const [untilAssessmentEnd, setUntilAssessmentEnd] =
    React.useState(false);
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  const choices = assessments.filter(item =>
    item.state === "Published" && item.subject === target
  );

  const selected = choices.find(item => item.id === assessmentId);

  const useUntilEnd =
    kind === "pin" &&
    Boolean(selected) &&
    untilAssessmentEnd;

  async function submit(event) {
    event.preventDefault();
    if (busy) return;

    setError("");

    if ((kind === "makeup" || assessmentId) && !selected) {
      setError("Choose a published assessment.");
      return;
    }

    let start;
    let end;

    if (useUntilEnd) {
      start = Math.max(
        Date.now(),
        scheduleTime(selected.start)
      );
      end = assessmentClosing(selected);

      if (
        !Number.isFinite(start) ||
        !Number.isFinite(end) ||
        end <= start
      ) {
        setError("This assessment has ended or is unavailable.");
        return;
      }
    } else {
      const values = new FormData(event.currentTarget);

      if (!validWindow(values.get("start"), values.get("end"))) {
        setError(
          "Start must be current or future, and end must follow it."
        );
        return;
      }

      start = scheduleTime(values.get("start"));
      end = scheduleTime(values.get("end"));

      if (
        kind === "pin" &&
        selected &&
        (
          start < scheduleTime(selected.start) ||
          end > assessmentClosing(selected)
        )
      ) {
        setError(
          "Choose a PIN window within the assessment's scheduled time."
        );
        return;
      }

      if (
        kind === "pin" &&
        selected &&
        end - start > 15 * 60 * 1000
      ) {
        setError(
          "Choose a window of up to 15 minutes, or enable availability until the assessment ends."
        );
        return;
      }
    }

    setBusy(true);

    try {
      await onGenerate({
        subject: target,
        kind,
        assessmentId: selected?.id,
        studentKey: request?.studentKey || student?.number,
        requestId: request?.id,
        start,
        end,
        untilAssessmentEnd: useUntilEnd,
      });
    } catch (error) {
      setError(error.message || "Could not generate the code.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="spec-form" onSubmit={submit}>
      <h2 id="admin-dialog-title">
        {request || initialKind === "makeup"
          ? "Generate exemption token"
          : "Generate access code"}
      </h2>

      {request || student ? (
        <PortalDetails
          compact
          rows={[
            ["Student", request?.studentName || student.name],
            ["Subject and section", classTitle(classes[target])],
            ...(request
              ? [["Assessment", selected?.title]]
              : []),
          ]}
        />
      ) : (
        <ClassTarget
          classes={classes}
          value={target}
          onChange={index => {
            setTarget(index);
            setAssessmentId("");
            setUntilAssessmentEnd(false);
            setError("");
          }}
        />
      )}

      {!request && initialKind === "pin" && (
        <AdminField label="Code type">
          <select
            value={kind}
            disabled={busy}
            onChange={event => {
              setKind(event.target.value);
              setAssessmentId("");
              setUntilAssessmentEnd(false);
              setError("");
            }}
          >
            <option value="pin">Session PIN</option>
            <option value="makeup">
              Single-use exemption token
            </option>
          </select>
        </AdminField>
      )}

      {!request && (
        <AdminField label="Assessment">
          <select
            value={assessmentId}
            required={kind === "makeup"}
            disabled={busy}
            onChange={event => {
              setAssessmentId(event.target.value);
              setUntilAssessmentEnd(false);
              setError("");
            }}
          >
            <option value="" disabled={kind === "makeup"}>
              {kind === "makeup"
                ? "Select assessment"
                : "Class session only"}
            </option>

            {choices.map(item => (
              <option value={item.id} key={item.id}>
                {item.title}
              </option>
            ))}
          </select>
        </AdminField>
      )}

      {selected && (
        <p>
          Assessment schedule ·{" "}
          {timestamp(scheduleTime(selected.start))}
          {" – "}
          {timestamp(assessmentClosing(selected))} PHT
        </p>
      )}

      {kind === "pin" && selected && (
        <label className="spec-choice">
          <input
            type="checkbox"
            checked={untilAssessmentEnd}
            disabled={busy}
            onChange={event => {
              setUntilAssessmentEnd(event.target.checked);
              setError("");
            }}
          />
          <span>
            Keep PIN active until the assessment ends
          </span>
        </label>
      )}

      {useUntilEnd ? (
        <p>
          The PIN starts when generated, or at the scheduled
          assessment start if it has not started yet.
          It expires at the scheduled end. Closing the
          assessment early also blocks access.
        </p>
      ) : (
        <>
          <AccessCodeScheduleFields />

          {kind === "pin" && selected && (
            <p>Choose a PIN window of up to 15 minutes.</p>
          )}
        </>
      )}

      {error && (
        <p role="alert" className="assessment-error">
          {error}
        </p>
      )}

      <div className="admin-buttons">
        <AdminButton
          tone="plain"
          disabled={busy}
          onClick={onCancel}
        >
          Cancel
        </AdminButton>

        <AdminButton
          type="submit"
          tone="primary"
          disabled={busy}
        >
          {busy ? "Generating..." : "Generate code"}
        </AdminButton>
      </div>
    </form>
  );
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
const questionCount = assessment.serverAssessment
  ? assessment.questionCount
  : assessment.questions.length;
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
  const [questions] = React.useState(() => {
  if (assessment.serverAssessment) {
    return assessment.questions.map(question => {
      const options = question.optionOrder.map(index => ({
        label: question.choices[index],
        value: assessmentChoices[index],
      }));

      return { ...question, options };
    });
  }

  return assessment.draft?.questions ||
    (assessment.shuffleQuestions ? shuffle(assessment.questions) : assessment.questions)
      .map(question => {
        const options = question.choices.map((label, index) => ({
          label,
          value: assessmentChoices[index],
        }));

        return {
          ...question,
          options: assessment.shuffleChoices ? shuffle(options) : options,
        };
      });
});
  const [deadline]=React.useState(()=>assessment.draft?.deadline ?? Math.min(assessment.closing,assessment.asynchronous ? Date.now()+60000*Number(assessment.minutes) : Infinity));
  const [remaining,setRemaining]=React.useState(()=>Math.max(0,Math.ceil((deadline-Date.now())/1000)));
  const [index, setIndex] = React.useState(() => {
  if (assessment.serverAssessment) {
    try {
      const saved = JSON.parse(
        sessionStorage.getItem("paez-active-assessment") || "null"
      );

      if (
        saved?.attemptId === assessment.attemptId &&
        Number.isInteger(saved.questionIndex) &&
        saved.questionIndex >= 0 &&
        saved.questionIndex < questions.length
      ) {
        return saved.questionIndex;
      }
    } catch (error) {
      console.error("Could not restore the question position.", error);
    }
  }

  return assessment.draft?.index ?? 0;
});
  const [responses,setResponses]=React.useState(assessment.draft?.responses || {});
  const [answerSaveError, setAnswerSaveError] = React.useState("");
  const [deviceSaveError, setDeviceSaveError] = React.useState("");
  const [submissionFailed, setSubmissionFailed] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [teacherClosed, setTeacherClosed] = React.useState(false);
  const [visibilityState, setVisibilityState] = React.useState(() => ({
  locked: Boolean(assessment.visibilityLockedAt),
  version: Number(assessment.visibilityLockVersion ?? 0),
  hiddenCount: Number(assessment.visibilityHiddenCount ?? 0),
}));

const visibilityStateRef = React.useRef(visibilityState);
const lastRetriedLockVersion = React.useRef(
  Number(assessment.visibilityLockVersion ?? 0)
);
  const [recoveryBusy, setRecoveryBusy] = React.useState(false);
const [recoveryMessage, setRecoveryMessage] = React.useState("");
  const [recoveryReady, setRecoveryReady] = React.useState(
  !assessment.serverAssessment
);
const answerSaveQueue = React.useRef(Promise.resolve());
const unsavedAnswers = React.useRef({});
const answerVersion = React.useRef(0);
  const [review, setReview] = React.useState(() => {
  if (!assessment.serverAssessment) return false;

  try {
    const saved = JSON.parse(
      sessionStorage.getItem("paez-active-assessment") || "null"
    );

    return saved?.attemptId === assessment.attemptId && saved.review === true;
  } catch (error) {
    console.error("Could not restore the review screen.", error);
    return false;
  }
});
  const [details, setDetails] = React.useState(() => {
  if (!assessment.serverAssessment) return false;

  try {
    const saved = JSON.parse(
      sessionStorage.getItem("paez-active-assessment") || "null"
    );

    return saved?.attemptId === assessment.attemptId && saved.details === true;
  } catch (error) {
    console.error("Could not restore assessment details.", error);
    return false;
  }
});
  const [confirmed,setConfirmed]=React.useState(false);
  const [flags, setFlags] = React.useState(() => {
  if (assessment.serverAssessment) {
    try {
      const saved = JSON.parse(
        sessionStorage.getItem("paez-active-assessment") || "null"
      );

      if (
        saved?.attemptId === assessment.attemptId &&
        saved.flags &&
        typeof saved.flags === "object" &&
        !Array.isArray(saved.flags)
      ) {
        return saved.flags;
      }
    } catch (error) {
      console.error("Could not restore review flags.", error);
    }
  }

  return assessment.draft?.flags || {};
});
  const heading=React.useRef(null);
  const finished=React.useRef(false);
  const focusLosses=React.useRef(0);
  const wasHidden=React.useRef(false);
  const question=questions[index];
  const value=responses[question.id] ?? (question.kind==="multiple" ? [] : "");
  const answered=Array.isArray(value) ? value.length>0 : Boolean(value.trim());
  async function finish(expired) {
  if (assessment.serverAssessment && !recoveryReady) return;
  if (finished.current) return;
  finished.current = true;
  setSubmitting(true);
  setSubmissionFailed(false);

  if (!assessment.serverAssessment) {
    onComplete({
      ...gradeAssessment(assessment, questions, responses),
      expired,
      submittedAt: expired ? deadline : Date.now(),
    });
    return;
  }

  try {
    // Wait for answer-save requests already in the queue.
    await answerSaveQueue.current;

    if (Object.keys(unsavedAnswers.current).length > 0) {
      throw new Error(
        "Some answers have not reached the hub. Retry saving before submitting."
      );
    }

    const response = await fetch("/api/assessments/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        attempt_id: assessment.attemptId,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Could not submit the assessment.");
    }

    onComplete({
      score: data.score,
      total: data.total_points,
      correctCount: data.correct_count,
      scoreReleased: data.score_released,
      expired,
      submittedAt: Date.parse(data.submitted_at.replace(" ", "T") + "+08:00"),
    });
  } catch (error) {
    finished.current = false;
    setSubmitting(false);
    setSubmissionFailed(true);
    setAnswerSaveError(error.message || "Could not connect to the hub.");
  }
}
  React.useEffect(()=>{
    const timer=setInterval(()=>setRemaining(Math.max(0,Math.ceil((deadline-Date.now())/1000))),250);
    return ()=>clearInterval(timer);
  },[deadline]);
  React.useEffect(() => {
  if (!assessment.serverAssessment || !assessment.id) return;

  let active = true;
  let checking = false;

  async function checkTeacherClosure() {
    if (checking) return;
    checking = true;

    try {
      const response = await fetch(
        "/api/assessments/attempt?assessment_id=" +
          encodeURIComponent(assessment.id),
        { cache: "no-store" }
      );

      if (!response.ok) return;

      const data = await response.json();
      if (active && data.attempt?.id === assessment.attemptId) {
  const nextState = {
    locked: Boolean(data.attempt.visibility_locked_at),
    version: Number(data.attempt.visibility_lock_version ?? 0),
    hiddenCount: Number(data.attempt.visibility_hidden_count ?? 0),
  };

  visibilityStateRef.current = nextState;
  setVisibilityState(nextState);
}

      if (
        active &&
        data.attempt?.id === assessment.attemptId &&
        data.attempt?.status === "Submitted"
      ) {
        setTeacherClosed(true);
      }
    } catch (error) {
      console.error("Could not check assessment closure:", error);
    } finally {
      checking = false;
    }
  }

  checkTeacherClosure();
  const timer = setInterval(checkTeacherClosure, 5000);

  return () => {
    active = false;
    clearInterval(timer);
  };
}, [assessment.id, assessment.attemptId, assessment.serverAssessment]);
React.useEffect(() => {
  if (!teacherClosed) return;

  let active = true;
  let checking = false;

  // Stop further edits and automatic submission attempts.
  finished.current = true;
  setSubmitting(true);

  async function loadClosedResult() {
    if (checking) return;
    checking = true;

    try {
      const response = await fetch(
        "/api/assessments/result?assessment_id=" +
          encodeURIComponent(assessment.id),
        { cache: "no-store" }
      );

      const data = await response.json();

      if (!response.ok || !data.result) {
        throw new Error(data.error || "Could not load the submitted result.");
      }

      if (!active) return;

      const result = data.result;

      onComplete({
        score: result.score,
        total: result.total_points,
        correctCount: result.correct_count,
        scoreReleased: result.score_released,
        expired: false,
        submittedAt: Date.parse(
          result.submitted_at.replace(" ", "T") + "+08:00"
        ),
      });
    } catch (error) {
      if (active) {
        setAnswerSaveError(
          "This attempt has been submitted. Waiting for the result from the hub."
        );
      }
    } finally {
      checking = false;
    }
  }

  loadClosedResult();
  const timer = setInterval(loadClosedResult, 5000);

  return () => {
    active = false;
    clearInterval(timer);
  };
}, [teacherClosed, assessment.id]);
  React.useEffect(() => {
  if (remaining === 0 && recoveryReady) finish(true);
}, [remaining, recoveryReady]);
  React.useEffect(()=>{
    function checkFocus() {
      const hidden=document.hidden;
      if(finished.current || hidden===wasHidden.current)return;
      const time=Date.now();
      if(time>=deadline){finish(true);return;}
      wasHidden.current=hidden;
onVisibilityChange(
  hidden,
  time,
  "Visible again",
  visibilityStateRef.current.version
);
if (
  !hidden ||
  assessment.serverAssessment ||
  assessment.autoLockEnabled === false
) return;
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
  const queueAnswerSave = (questionId, answer) => {
  const version = ++answerVersion.current;

  unsavedAnswers.current[questionId] = { answer, version };

  answerSaveQueue.current = answerSaveQueue.current
    .then(async () => {
      const response = await fetch("/api/assessments/save-answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attempt_id: assessment.attemptId,
          question_id: questionId,
          response: answer,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not save the answer.");
      }

      if (unsavedAnswers.current[questionId]?.version === version) {
  delete unsavedAnswers.current[questionId];

  try {
    const key = "paez-pending-v1-" + assessment.attemptId;
    const saved = JSON.parse(localStorage.getItem(key) || "{}");

    if (!saved || typeof saved !== "object" || Array.isArray(saved)) {
      throw new Error("Invalid device backup.");
    }

    delete saved[questionId];

    if (Object.keys(saved).length === 0) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, JSON.stringify(saved));
    }
  } catch (error) {
    setDeviceSaveError(
      "Could not update the device backup. Tell your teacher."
    );
  }
}

      if (Object.keys(unsavedAnswers.current).length === 0) {
        setAnswerSaveError("");
      }
    })
    .catch(error => {
      setAnswerSaveError(
        error.message || "Could not connect to the hub. Retry saving your answers."
      );
    });
};
React.useEffect(() => {
  if (!assessment.serverAssessment || !assessment.attemptId) return;

  try {
    const key = "paez-pending-v1-" + assessment.attemptId;
    const saved = JSON.parse(localStorage.getItem(key) || "{}");

    if (!saved || typeof saved !== "object" || Array.isArray(saved)) {
      throw new Error("Invalid device backup.");
    }

    const validIds = new Set(questions.map(question => question.id));

    const pending = Object.entries(saved).filter(([questionId, answer]) =>
      validIds.has(questionId) &&
      (typeof answer === "string" ||
        (Array.isArray(answer) && answer.every(value => typeof value === "string")))
    );
    if (pending.length !== Object.keys(saved).length) {
  throw new Error("The device backup contains invalid data.");
}

    if (pending.length) {
      setResponses(previous => ({
        ...previous,
        ...Object.fromEntries(pending),
      }));

      pending.forEach(([questionId, answer]) => {
        queueAnswerSave(questionId, answer);
      });
    }
    setRecoveryReady(true);
  } catch (error) {
    setDeviceSaveError(
      "Could not restore the device backup. Tell your teacher."
    );
  }
}, [assessment.attemptId]);
const requestAnswerRecovery = async () => {
  if (recoveryBusy || finished.current) return;

  setRecoveryBusy(true);
  setRecoveryMessage("");

  try {
    // Let any save requests already in progress finish first.
    await answerSaveQueue.current;

    const answers = Object.fromEntries(
      Object.entries(unsavedAnswers.current).map(([questionId, entry]) => [
        questionId,
        entry.answer,
      ])
    );

    if (Object.keys(answers).length === 0) {
      throw new Error("There are no pending answers to send for review.");
    }

    const response = await fetch("/api/assessments/request-recovery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        attempt_id: assessment.attemptId,
        answers,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Could not send the recovery request.");
    }

    setRecoveryMessage("Answers sent for teacher review.");
  } catch (error) {
    setRecoveryMessage(
      error.message || "Could not connect to the hub."
    );
  } finally {
    setRecoveryBusy(false);
  }
};
const retryAnswerSaves = () => {
if (
  finished.current ||
  (assessment.serverAssessment &&
    (visibilityStateRef.current.locked || Date.now() >= deadline))
) return;
  const pending = Object.entries(unsavedAnswers.current);

  pending.forEach(([questionId, entry]) => {
    queueAnswerSave(questionId, entry.answer);
  });
};
React.useEffect(() => {
  if (!assessment.serverAssessment ||
      !recoveryReady ||
      visibilityState.locked ||
      finished.current ||
      Date.now() >= deadline) {
    return;
  }

  if (visibilityState.version <= lastRetriedLockVersion.current) return;

  lastRetriedLockVersion.current = visibilityState.version;
  retryAnswerSaves();
}, [
  assessment.serverAssessment,
  recoveryReady,
  visibilityState.locked,
  visibilityState.version,
  deadline,
]);
const respond = answer => {
  if (
  teacherClosed ||
  finished.current ||
  (assessment.serverAssessment &&
    (visibilityStateRef.current.locked || Date.now() >= deadline))
) return;
  const questionId = question.id;

  setResponses(previous => ({
    ...previous,
    [questionId]: answer,
  }));

  if (assessment.serverAssessment) {
  try {
    const key = "paez-pending-v1-" + assessment.attemptId;
    const saved = JSON.parse(localStorage.getItem(key) || "{}");

    if (!saved || typeof saved !== "object" || Array.isArray(saved)) {
      throw new Error("Invalid device backup.");
    }

    saved[questionId] = answer;
    localStorage.setItem(key, JSON.stringify(saved));
    setDeviceSaveError("");
  } catch (error) {
    setDeviceSaveError(
      "Could not save a backup on this device. Tell your teacher."
    );
  }

  queueAnswerSave(questionId, answer);
}
};
  const timeLeft=Math.floor(remaining/60)+":"+String(remaining%60).padStart(2,"0")+" remaining";
  const changeDetails = open => {
  if (assessment.serverAssessment) {
    try {
      const saved = JSON.parse(
        sessionStorage.getItem("paez-active-assessment") || "null"
      );

      if (saved?.attemptId === assessment.attemptId) {
        saved.details = open;
        sessionStorage.setItem("paez-active-assessment", JSON.stringify(saved));
      }
    } catch (error) {
      console.error("Could not save assessment details state.", error);
    }
  }

  setDetails(open);
};
  const goToQuestion = next => {
  if (assessment.serverAssessment) {
    try {
      const saved = JSON.parse(
        sessionStorage.getItem("paez-active-assessment") || "null"
      );

      if (saved?.attemptId === assessment.attemptId) {
        saved.questionIndex = next;
        saved.questionIndex = next;
        saved.review = false;
        sessionStorage.setItem(
          "paez-active-assessment",
          JSON.stringify(saved)
        );
      }
    } catch (error) {
      console.error("Could not save the question position.", error);
    }
  }

  setIndex(next);
  setReview(false);
  setConfirmed(false);
};
  const submit=()=>finish(Date.now()>=deadline);
  const answeredCount=Object.entries(responses).filter(([,response])=>Array.isArray(response) ? response.length : response.trim()).length;
  const points=assessmentPoints(assessment,question);
const visibilityWarning =
  assessment.serverAssessment &&
  assessment.autoLockEnabled !== false &&
  !visibilityState.locked &&
  visibilityState.hiddenCount > 0 &&
  visibilityState.hiddenCount < 3 ? (
    <div className="assessment-error" role="alert">
      <strong>Warning {visibilityState.hiddenCount} of 3</strong>
      <p>
        The hub recorded that your assessment page became hidden.
        Keep this page visible. At three hidden-page events, answering
        will be locked until your teacher unlocks the attempt.
      </p>
    </div>
  ) : null;
  const summary=<ExamCard className="student-exam-progress-card">
    {visibilityWarning}
  {submitting && <p role="status">Submitting your assessment...</p>}
  {deviceSaveError && <p role="alert">{deviceSaveError}</p>}
  {recoveryMessage && <p role="status">{recoveryMessage}</p>}

{assessment.serverAssessment && remaining === 0 && answerSaveError &&
  <AdminButton
    tone="plain"
    disabled={recoveryBusy}
    onClick={requestAnswerRecovery}
  >
    {recoveryBusy ? "Sending..." : "Request teacher review"}
  </AdminButton>
}
  {(answerSaveError || submissionFailed) && <>
  {answerSaveError && <p role="alert">{answerSaveError}</p>}
  <AdminButton tone="plain" onClick={retryAnswerSaves}>
  Retry saving answers
</AdminButton>
{submissionFailed && <AdminButton
  tone="plain"
  onClick={() => finish(Date.now() >= deadline)}
>
  Retry submission
</AdminButton>}
</>}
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
  if (teacherClosed) {
  return <section className="spec-form" role="status">
    <h2>Assessment submitted</h2>
    <p>
      The hub has submitted this attempt. Loading your result...
    </p>
    {answerSaveError && <p>{answerSaveError}</p>}
  </section>;
}
if (
  assessment.serverAssessment &&
  visibilityState.locked &&
  remaining > 0
) {
  return <section className="spec-form" role="status">
    <h2>Your assessment attempt is locked</h2>
    <p>
      The hub recorded three hidden-page events. Ask your teacher to unlock
      your attempt.
    </p>
    <p>Your original deadline continues while the attempt is locked.</p>
    <p role="timer">{timeLeft}</p>
    <p>This page checks the hub automatically for an unlock.</p>
  </section>;
}
  if(details) return <ExamPage step={0} backLabel="Back to questions" onBack={()=>changeDetails(false)}>
    <ExamCard><h2 className="screen-264-1139-p-12">{assessment.title}</h2>
    {visibilityWarning}
      {assessment.instructions && <p className="assessment-instructions">{assessment.instructions}</p>}
      <p role="timer">{timeLeft}</p>
      <AdminButton tone="primary" onClick={()=>changeDetails(false)}>Resume {assessmentName}</AdminButton>
    </ExamCard>
  </ExamPage>;
  return <ExamPage step={review ? 2 : 1} backLabel={review ? "Back to questions" : "Back to "+assessmentName+" details"}
    onBack={()=>review ? goToQuestion(index) : changeDetails(true)}>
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
        onClick={() => {
  const nextFlags = {
    ...flags,
    [question.id]: !flags[question.id],
  };

  setFlags(nextFlags);

  if (assessment.serverAssessment) {
    try {
      const saved = JSON.parse(
        sessionStorage.getItem("paez-active-assessment") || "null"
      );

      if (saved?.attemptId === assessment.attemptId) {
        saved.flags = nextFlags;
        sessionStorage.setItem("paez-active-assessment", JSON.stringify(saved));
      }
    } catch (error) {
      console.error("Could not save review flags.", error);
    }
  }
}}>⚐ {flags[question.id] ? "Remove flag" : "Flag for review"}</button>
      </ExamCard>
      <div className="student-exam-feedback" role="status"><span aria-hidden="true">✓</span><div>
        <strong>{answered ? "Answer selected" : "Select an answer"}</strong>
        <p>{answeredCount} of {questions.length} questions answered</p>
      </div></div></div>
      <div className="student-exam-column">{summary}
        <div className="student-exam-buttons">
          {index>0 && <AdminButton tone="plain" onClick={()=>goToQuestion(index-1)}>Previous</AdminButton>}
          <AdminButton tone="primary" disabled={!remaining} onClick={()=>{
            if(Date.now()>=deadline)submit();
            else if (index === questions.length - 1) {
  if (assessment.serverAssessment) {
    try {
      const saved = JSON.parse(
        sessionStorage.getItem("paez-active-assessment") || "null"
      );

      if (saved?.attemptId === assessment.attemptId) {
        saved.review = true;
        sessionStorage.setItem("paez-active-assessment", JSON.stringify(saved));
      }
    } catch (error) {
      console.error("Could not save the review screen.", error);
    }
  }

  setReview(true);
}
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
          <p>{item.type} · {item.asynchronous ? item.minutes+" mins" : "Class session"} · {item.serverAssessment ? item.questionCount : item.questions.length}{" "}
{(item.serverAssessment ? item.questionCount : item.questions.length) === 1
  ? "question"
  : "questions"} </p>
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
function StudentAnswerRecovery({ item }) {
  const [attempt, setAttempt] = React.useState(null);
  const [recovery, setRecovery] = React.useState(null);
  const [pending, setPending] = React.useState(null);
  const [message, setMessage] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    let active = true;

    async function loadRecovery() {
      try {
        const response = await fetch(
          "/api/assessments/attempt?assessment_id=" +
            encodeURIComponent(item.id),
          { cache: "no-store" }
        );

        if (response.status === 404) return;

        const data = await response.json();

        if (!response.ok || !data.attempt) {
          throw new Error("Could not look up the attempt.");
        }

        const key = "paez-pending-v1-" + data.attempt.id;
        const saved = JSON.parse(localStorage.getItem(key) || "{}");

        if (!saved || typeof saved !== "object" || Array.isArray(saved)) {
          throw new Error("Could not read the device backup.");
        }

        if (active) {
  setAttempt(data.attempt);
  setRecovery(data.recovery);

  if (Object.keys(saved).length > 0) {
    setPending(saved);
  }
}
      } catch (error) {
        if (active) {
          setMessage(error.message || "Could not load the device backup.");
        }
      }
    }

    loadRecovery();

    return () => {
      active = false;
    };
  }, [item.id]);

  async function requestReview() {
    if (busy || !attempt || !pending) return;

    setBusy(true);
    setMessage("");

    try {
      const response = await fetch("/api/assessments/request-recovery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attempt_id: attempt.id,
          answers: pending,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not send the request.");
      }

      setMessage("Answers sent for teacher review.");
      setRecovery({ status: "Pending" });
    } catch (error) {
      setMessage(error.message || "Could not connect to the hub.");
    } finally {
      setBusy(false);
    }
  }

  return <>
    {message && <p role="status">{message}</p>}
    {recovery && <p>Recovery request: {recovery.status}</p>}

    {attempt && pending &&
  recovery?.status !== "Pending" &&
  recovery?.status !== "Accepted" &&
  <div className="admin-buttons">
      <AdminButton tone="plain" disabled={busy} onClick={requestReview}>
        {busy ? "Sending..." : "Request teacher review"}
      </AdminButton>
    </div>}
  </>;
}
function AssessmentAccess({item,token,onStart,onClose,samplePin,unavailable,clock,lock}) {
  const [error,setError]=React.useState("");
  const [starting, setStarting] = React.useState(false);
  const [kind,setKind]=React.useState(token ? "makeup" : "pin");
  const canUsePin =
  item.closedAt == null &&
  clock >= scheduleTime(item.start) &&
  clock < assessmentClosing(item);
  const canEnterCode=!unavailable && !lock && (kind==="makeup" || canUsePin);
 const accessField=(method,label)=><form className="spec-form" key={method} onSubmit={async event=>{
  event.preventDefault();
  if (starting) return;

  const code = String(
  new FormData(event.currentTarget).get("code") || ""
).trim();
  setError("");
  setStarting(true);

  try {
    const started = await onStart(code, method);

    if (!started) {
      setError("Enter an active " + label.toLowerCase() + " issued for this assessment.");
    }
  } catch (error) {
    setError(error.message || "Could not start the assessment.");
  } finally {
    setStarting(false);
  }
}}>
        {method==="pin" && samplePin && <p>Demo session PIN · <strong>{samplePin}</strong></p>}
        <AdminField
  label={label}
  name="code"
  inputMode={
    method === "makeup" && item.serverAssessment
      ? "text"
      : "numeric"
  }
  pattern={
    method === "makeup" && item.serverAssessment
      ? "[a-fA-F0-9]{32}"
      : "[0-9]{4}"
  }
  maxLength={
    method === "makeup" && item.serverAssessment ? 32 : 4
  }
  defaultValue={method === "makeup" ? token || "" : ""}
  autoComplete="off"
  autoCapitalize="none"
  spellCheck={false}
  required
/>
        {error && <p className="assessment-error" role="alert">{error}</p>}
        <div className="admin-buttons">
          <AdminButton tone="plain" onClick={onClose}>Cancel</AdminButton>
         <AdminButton tone="primary" type="submit" disabled={starting}>
  {starting ? "Checking..." : method==="makeup" ? "Enter" : "Start assessment"}
</AdminButton>
        </div>
      </form>;
  return <section className="spec-form">
    <PortalDetails compact rows={[["Scheduled start",timestamp(scheduleTime(item.start))+" PHT"],["Scheduled end",timestamp(scheduleTime(item.end))+" PHT"]]}/>
    {item.instructions && <p className="assessment-instructions">{item.instructions}</p>}
    {item.serverAssessment
 ? <>
<p>
  {item.autoLockEnabled === false
    ? "Automatic locking is off. Hidden-page events are still recorded for teacher monitoring."
    : "Keep this assessment page visible. Three hidden-page events lock answering until your teacher unlocks the attempt. Your original deadline continues while locked."}
</p>

{unavailable ? (
  <p>This class is read-only.</p>
) : (
  <>
    <SpecTabs
      tabs={["Session PIN", "Exemption token"]}
      active={kind === "makeup" ? "Exemption token" : "Session PIN"}
      onChange={label => {
        setKind(label === "Exemption token" ? "makeup" : "pin");
        setError("");
      }}
    />

    {kind === "makeup" ? (
      <>
        <p>
          Enter the make-up token issued by your teacher.
          Access follows the approved make-up window.
        </p>
        {accessField("makeup", "Exemption token")}
      </>
    ) : item.closedAt != null ? (
      <p>
        Regular access was closed by the teacher.
        Approved make-up access uses the Exemption token tab.
      </p>
    ) : canUsePin ? (
      accessField("pin", "Session PIN")
    ) : (
      <p>The PIN can be entered during the assessment schedule.</p>
    )}
  </>
)}

  <StudentAnswerRecovery item={item} />
</>
  : unavailable ? <p>This class is read-only.</p> : lock ?
      !lock.unlockedAt && <p role="status">Your attempt was locked after the assessment tab was hidden three times. Ask your teacher to unlock it.</p> : <>
<p>
  {item.autoLockEnabled === false
    ? "Automatic locking is off. Hidden-page events are still recorded for teacher monitoring."
    : "Keep the assessment tab visible. The app records when the tab is hidden and locks your attempt after three events."}
</p>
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

function PeopleDirectory({
  accounts: previewAccounts,
  setAccounts,
  actor,
  verifyActor,
  log,
  clock,
  demo = false,
}) {
  const [filter, setFilter] = React.useState("All users");
  const [search, setSearch] = React.useState("");
  const [remoteAccounts, setRemoteAccounts] = React.useState({});
  const [loading, setLoading] = React.useState(!demo);
  const [loadError, setLoadError] = React.useState("");
  const [reload, setReload] = React.useState(0);
  const [pending, setPending] = React.useState(null);
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    if (demo) {
      setLoading(false);
      setLoadError("");
      return;
    }

    const controller = new AbortController();
    let active = true;

    async function loadAccounts() {
      setLoading(true);
      setLoadError("");
      setRemoteAccounts({});

      try {
        const response = await fetch("/api/accounts/list", {
          cache: "no-store",
          signal: controller.signal,
        });

        const data = await response.json();

        if (!response.ok || !Array.isArray(data.accounts)) {
          throw new Error(
            data.error || "Could not load the account list."
          );
        }

        if (!active) return;

        setRemoteAccounts(
          Object.fromEntries(
            data.accounts.map(account => [
              account.email,
              {
                ...account,
                user_uuid: account.id,
                deletedAt: account.deleted_at
                  ? Date.parse(
                      account.deleted_at.replace(" ", "T") + "+08:00"
                    )
                  : null,
              },
            ])
          )
        );
      } catch (error) {
        if (active && error.name !== "AbortError") {
          setLoadError(
            error.message || "Could not reach the Hub."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAccounts();

    return () => {
      active = false;
      controller.abort();
    };
  }, [demo, actor, reload]);

  const accounts = demo ? previewAccounts : remoteAccounts;
  const tabs = [
    "All users",
    "Staff",
    "Students",
    "Suspended",
    "Deleted",
  ];

  const query = search.trim().toLowerCase();

  const visible = Object.entries(accounts).filter(([email, item]) => {
    if (item.purged) return false;

    if (
      item.deletedAt &&
      clock - item.deletedAt >= 30 * dayMs
    ) {
      return false;
    }

    const matchesTab =
      filter === "Deleted"
        ? Boolean(item.deletedAt)
        : !item.deletedAt && (
            filter === "All users" ||
            (filter === "Staff" && item.role !== "Student") ||
            (filter === "Students" && item.role === "Student") ||
            (filter === "Suspended" && item.suspended)
          );

    const matchesSearch = [
      item.name,
      email,
      item.academic?.grade,
      item.academic?.strand,
      item.academic?.section,
    ].join(" ").toLowerCase().includes(query);

    return matchesTab && matchesSearch;
  });

  function select(email, action) {
    if (busy) return;

    if (
      !demo &&
      ![
        "Suspend account",
        "Resume account",
        "Delete account",
        "Restore account",
        "Demote access",
      ].includes(action)
    ) {
      return;
    }

    setError("");
    setPending({ email, action });
  }

  async function apply(event) {
    event.preventDefault();

    if (!pending || busy) return;

    const { email, action } = pending;
    const account = accounts[email];

    if (!account || email === actor) return;

    const form = event.currentTarget;

    setBusy(true);
    setError("");

    try {
      if (!demo) {
        if (action === "Demote access") {
          if (
            !["Admin", "Superadmin"].includes(account.role) ||
            account.suspended ||
            account.deletedAt
          ) {
            throw new Error(
              "Only active staff accounts can be demoted."
            );
          }

          const currentPassword = new FormData(form)
            .get("password");

          const response = await fetch("/api/accounts/demote", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              user_id: account.user_uuid,
              expected_role: account.role,
              current_password: currentPassword,
            }),
          });

          const data = await response.json();

          if (!response.ok) {
            throw new Error(
              data.error || "Could not change the account role."
            );
          }

          const expectedNewRole = account.role === "Superadmin"
            ? "Admin"
            : "Student";

          if (
            data.id !== account.user_uuid ||
            data.previous_role !== account.role ||
            data.role !== expectedNewRole
          ) {
            throw new Error(
              "The Hub returned an invalid role update."
            );
          }

          setRemoteAccounts(items => ({
            ...items,
            [email]: {
              ...items[email],
              role: data.role,
            },
          }));

          setPending(null);
          return;
        }

        if (account.role !== "Student") {
          throw new Error(
            "This action is available for student accounts only."
          );
        }

        const deleting = [
          "Delete account",
          "Restore account",
        ].includes(action);

        if (
          !deleting &&
          !["Suspend account", "Resume account"].includes(action)
        ) {
          throw new Error("This account action is unavailable.");
        }

        const body = deleting
          ? {
              user_id: account.user_uuid,
              action: action === "Delete account"
                ? "delete"
                : "restore",
              expected_deleted_at: account.deleted_at ?? null,
            }
          : {
              user_id: account.user_uuid,
              action: action === "Suspend account"
                ? "suspend"
                : "resume",
              expected_suspended: Boolean(account.suspended),
            };

        const response = await fetch(
          deleting
            ? "/api/accounts/deletion"
            : "/api/accounts/suspension",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || "Could not update the account."
          );
        }

        if (
          data.id !== account.user_uuid ||
          typeof data.suspended !== "boolean"
        ) {
          throw new Error(
            "The Hub returned an invalid account update."
          );
        }

        let deletedAt = null;

        if (deleting) {
          if (
            !Object.hasOwn(data, "deleted_at") ||
            (
              data.deleted_at !== null &&
              typeof data.deleted_at !== "string"
            )
          ) {
            throw new Error(
              "The Hub returned an invalid deletion status."
            );
          }

          deletedAt = data.deleted_at === null
            ? null
            : Date.parse(
                data.deleted_at.replace(" ", "T") + "+08:00"
              );

          if (deletedAt !== null && !Number.isFinite(deletedAt)) {
            throw new Error(
              "The Hub returned an invalid deletion date."
            );
          }
        }

        setRemoteAccounts(items => ({
          ...items,
          [email]: {
            ...items[email],
            suspended: data.suspended,
            ...(deleting
              ? {
                  deleted_at: data.deleted_at,
                  deletedAt,
                }
              : {}),
          },
        }));

        setPending(null);
        return;
      }

      if (action === "Demote access") {
        const password = new FormData(form).get("password");

        if (!await verifyActor(password)) {
          setError("Enter your current password.");
          return;
        }
      }

      setAccounts(items => {
        const current = items[email];
        if (!current) return items;

        const next =
          action === "Delete account"
            ? { ...current, deletedAt: Date.now() }
            : action === "Restore account"
              ? { ...current, deletedAt: null }
              : action === "Demote access"
                ? {
                    ...current,
                    role: current.role === "Superadmin"
                      ? "Admin"
                      : "Student",
                  }
                : {
                    ...current,
                    suspended: action === "Suspend account",
                  };

        return { ...items, [email]: next };
      });

      log(action, account.name);
      setPending(null);
    } catch (error) {
      setError(error.message || "Could not update the account.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AdminCard>
      <h2>People directory</h2>

      <SpecTabs
        tabs={tabs}
        active={filter}
        onChange={value => {
          setFilter(value);
          setPending(null);
        }}
      />

      <div className="spec-form">
        <AdminField
          label="Search accounts"
          type="search"
          placeholder="Name, email, grade, strand, or section"
          value={search}
          onChange={event => setSearch(event.target.value)}
        />

        <div className="admin-buttons">
          {!loading && !loadError && (
            <p role="status">
              {visible.length} matching accounts
            </p>
          )}

          {!demo && (
            <AdminButton
              tone="plain"
              disabled={loading}
              onClick={() => setReload(value => value + 1)}
            >
              {loading ? "Loading..." : "Refresh accounts"}
            </AdminButton>
          )}
        </div>
      </div>

      {loading ? (
        <p role="status">Loading accounts from the Hub...</p>
      ) : loadError ? (
        <p className="assessment-error" role="alert">
          {loadError}
        </p>
      ) : (
        <SpecTable
          headers={[
            "Full name",
            "Email",
            "Role",
            "Status",
            "Actions",
          ]}
                    rows={visible.map(([email, item]) => {
            const actions = item.deletedAt
              ? demo || item.role === "Student"
                ? ["Restore account"]
                : []
              : item.role === "Student"
                ? [
                    item.suspended
                      ? "Resume account"
                      : "Suspend account",
                    "Delete account",
                  ]
                : ["Admin", "Superadmin"].includes(item.role) &&
                    (demo || !item.suspended)
                  ? ["Demote access"]
                  : [];

            return [
              email,
              item.name,
              email,
              item.role,
              item.deletedAt
                ? "Deleted"
                : item.suspended
                  ? "Suspended"
                  : "Active",
              email === actor
                ? "Current account"
                : actions.length > 0
                  ? (
                      <SuperadminActions
                        label={"Actions for " + item.name}
                        actions={actions}
                        actionDisabled={() => busy}
                        onSelect={action => select(email, action)}
                      />
                    )
                  : "View only",
            ];
          })}
          empty="No accounts match this view."
        />
      )}

      <SpecDialog
        open={Boolean(pending)}
        onClose={() => !busy && setPending(null)}
        title={pending?.action}
      >
        {pending && (
          <form aria-busy={busy} onSubmit={apply}>
            <div className="superadmin-modal-card">
              <p>{accounts[pending.email]?.name}</p>

              {pending.action === "Demote access" && (
                <>
                  <p>
                    Change this account from{" "}
                    <strong>
                      {accounts[pending.email]?.role}
                    </strong>
                    {" "}to{" "}
                    <strong>
                      {accounts[pending.email]?.role === "Superadmin"
                        ? "Admin"
                        : "Student"}
                    </strong>?
                  </p>

                  <p>
                    The user must sign in again after the change.
                  </p>

                  {accounts[pending.email]?.role === "Admin" && (
                    <p>
                      Demotion is blocked while this teacher owns
                      classes or assessments.
                    </p>
                  )}

                  <PasswordField
                    label="Your current Superadmin password"
                    name="password"
                    autoComplete="current-password"
                    disabled={busy}
                    required
                  />
                </>
              )}

              {pending.action === "Delete account" && (
                <p>The account can be restored for 30 days.</p>
              )}

              {error && (
                <p className="assessment-error" role="alert">
                  {error}
                </p>
              )}
            </div>

            <div className="admin-buttons">
              <AdminButton
                disabled={busy}
                type="submit"
                tone="primary"
              >
                Confirm
              </AdminButton>

              <AdminButton
                tone="plain"
                disabled={busy}
                onClick={() => setPending(null)}
              >
                Cancel
              </AdminButton>
            </div>
          </form>
        )}
      </SpecDialog>
    </AdminCard>
  );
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

function SuperadminBackups({ demo = false }) {
  const [jobs, setJobs] = React.useState(null);
  const [loading, setLoading] = React.useState(!demo);
  const [creating, setCreating] = React.useState(false);
    const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [loadError, setLoadError] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [reload, setReload] = React.useState(0);

  const submitting = React.useRef(false);
  const mounted = React.useRef(false);
  const postController = React.useRef(null);

  React.useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
      postController.current?.abort();
    };
  }, []);

  React.useEffect(() => {
    if (demo) return;

    let active = true;
    let checking = false;
    const controller = new AbortController();

    async function loadJobs() {
      if (checking) return;
      checking = true;
      if (active) setLoading(true);

      try {
        const response = await fetch("/api/superadmin/backups", {
          cache: "no-store",
          signal: controller.signal,
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.error || "Could not load backup history."
          );
        }

        const statuses = [
          "Queued",
          "Running",
          "Completed",
          "Failed",
        ];

        if (
          !Array.isArray(result.jobs) ||
          result.jobs.some(job =>
            !job ||
            typeof job.id !== "string" ||
            !statuses.includes(job.status) ||
            !Number.isFinite(Date.parse(job.requested_at))
          )
        ) {
          throw new Error(
            "The server returned invalid backup history."
          );
        }

        if (active) {
          setJobs(result.jobs);
          setLoadError("");
        }
      } catch (error) {
        if (active && error.name !== "AbortError") {
          setLoadError(
            error.message || "Could not load backup history."
          );
        }
      } finally {
        checking = false;
        if (active) setLoading(false);
      }
    }

    loadJobs();

    const timer = setInterval(() => {
      if (!document.hidden) loadJobs();
    }, 5000);

    return () => {
      active = false;
      controller.abort();
      clearInterval(timer);
    };
  }, [demo, reload]);

  const hasActiveJob = (jobs || []).some(job =>
    job.status === "Queued" || job.status === "Running"
  );

  async function createBackup() {
    if (
      demo ||
      submitting.current ||
      loading ||
      loadError ||
      jobs === null ||
      hasActiveJob
    ) return;

    setConfirmOpen(false);

    submitting.current = true;
    setCreating(true);
    setMessage("");

    const controller = new AbortController();
    postController.current = controller;

    try {
      const response = await fetch("/api/superadmin/backups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "create" }),
        signal: controller.signal,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Could not request a backup."
        );
      }

      if (!result.job || result.job.status !== "Queued") {
        throw new Error(
          "Could not confirm the request. Check backup history."
        );
      }

      if (mounted.current) {
        setMessage(
          "Backup request accepted. See its current status below."
        );
      }
    } catch (error) {
      if (mounted.current && error.name !== "AbortError") {
        setMessage(
          error.message ||
          "Could not confirm the request. Check backup history."
        );
      }
    } finally {
      submitting.current = false;
      postController.current = null;

      if (mounted.current) {
        setCreating(false);
        setLoading(true);
        setReload(value => value + 1);
      }
    }
  }

  function requestedTime(value) {
    return new Date(value).toLocaleString("en-PH", {
      timeZone: "Asia/Manila",
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit",
    }) + " PHT";
  }

  function failureMessage(code) {
    if (code === "WORKER_INTERRUPTED") {
      return "Worker interrupted. Create a new backup.";
    }

    if (code === "REQUESTER_UNAVAILABLE") {
      return "Requester is no longer authorized.";
    }

    return "Backup failed. Ask the system operator to check the worker.";
  }

  if (demo) return null;

  return (
    <AdminCard>
      <SpecDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Create system backup?"
      >
        <div className="superadmin-modal-card">
          <p>
            This backup will include the database, registered
            module PDFs, and exemption attachments.
          </p>
          <p>
            Progress will appear in your backup history.
          </p>
        </div>

        <div className="admin-buttons">
          <AdminButton
            tone="plain"
            autoFocus
            onClick={() => setConfirmOpen(false)}
          >
            Cancel
          </AdminButton>

          <AdminButton
            tone="primary"
            onClick={createBackup}
            disabled={
              creating ||
              loading ||
              jobs === null ||
              !!loadError ||
              hasActiveJob
            }
          >
            Create backup
          </AdminButton>
        </div>
      </SpecDialog>

      <div className="superadmin-section-heading">
        <h2>Backups</h2>

        <AdminButton
          tone="primary"
          onClick={() => setConfirmOpen(true)}
          disabled={
            creating ||
            loading ||
            jobs === null ||
            !!loadError ||
            hasActiveJob
          }
        >
          {creating ? "Requesting..." : "Create backup"}
        </AdminButton>
      </div>

      <p>
        Includes the database, registered module PDFs,
        and exemption attachments.
      </p>

      <AdminButton
        disabled={loading}
        onClick={() => setReload(value => value + 1)}
      >
        {loading ? "Checking..." : "Refresh backup history"}
      </AdminButton>

      {message && <p role="status">{message}</p>}

      {loadError && (
        <p className="assessment-error" role="alert">
          {loadError}{" "}
          {jobs !== null ? "Displayed history may be outdated." : ""}
        </p>
      )}

      {jobs !== null && jobs.length === 0 && (
        <p>No backup requests yet.</p>
      )}

      {hasActiveJob && (
        <p>
          A backup is queued or running.
          Keep the backup worker running.
        </p>
      )}

      {jobs !== null && jobs.length > 0 && (
        <div style={{
          overflowX: "auto",
          maxHeight: 360,
          overflowY: "auto",
        }}>
          <table style={{
            width: "100%",
            textAlign: "left",
            borderCollapse: "collapse",
          }}>
            <thead>
              <tr>
                <th>Requested</th>
                <th>Status</th>
                <th>Size</th>
                                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {jobs.map(job => (
                <tr key={job.id}>
                  <td style={{ padding: "12px 8px" }}>
                    {requestedTime(job.requested_at)}
                  </td>

                  <td style={{ padding: "12px 8px" }}>
                    {job.status}

                    {job.status === "Failed" && (
                      <small style={{ display: "block" }}>
                        {failureMessage(job.error_code)}
                      </small>
                    )}
                  </td>

                  <td style={{ padding: "12px 8px" }}>
                    {job.status === "Completed" &&
                     job.archive_bytes !== null
                      ? (
                          Number(job.archive_bytes) / 1000000
                        ).toFixed(2) + " MB"
                      : "Pending"}
                  </td>
                                    <td style={{ padding: "12px 8px" }}>
                    {job.status === "Completed" && (
                      <a
                        className="admin-button"
                        href={`/api/superadmin/backups/download?job_id=${encodeURIComponent(job.id)}`}
                        target="_blank"
                        rel="noopener"
                      >
                        Download
                      </a>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminCard>
  );
}

function InfrastructureSettings({ demo = false }) {
  const [snapshot, setSnapshot] = React.useState(null);
  const [loading, setLoading] = React.useState(!demo);
  const [error, setError] = React.useState("");
  const [reload, setReload] = React.useState(0);

  React.useEffect(() => {
    if (demo) {
      setLoading(false);
      return;
    }

    let active = true;
    let checking = false;
    const controller = new AbortController();

    async function loadStatus() {
      if (checking) return;
      checking = true;
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          "/api/superadmin/system-status",
          {
            cache: "no-store",
            signal: controller.signal,
          }
        );
        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.error || "Could not load system diagnostics."
          );
        }

        if (
          !result.disk ||
          !result.database ||
          !result.runtime ||
          !Number.isFinite(Date.parse(result.checked_at))
        ) {
          throw new Error("The server returned invalid diagnostic data.");
        }

        if (active) setSnapshot(result);
      } catch (error) {
        if (active && error.name !== "AbortError") {
          setError(
            error.message || "Could not connect to the server."
          );
        }
      } finally {
        checking = false;
        if (active) setLoading(false);
      }
    }

    loadStatus();

    const timer = setInterval(() => {
      if (!document.hidden) loadStatus();
    }, 30000);

    return () => {
      active = false;
      controller.abort();
      clearInterval(timer);
    };
  }, [demo, reload]);

  function storageBytes(value) {
    if (
      typeof value !== "number" ||
      !Number.isFinite(value) ||
      value < 0
    ) {
      return "Unavailable";
    }

    if (value === 0) return "0 B";

    const units = ["B", "KB", "MB", "GB", "TB", "PB"];
    const unit = Math.min(
      units.length - 1,
      Math.max(0, Math.floor(Math.log10(value) / 3))
    );

    return (value / Math.pow(1000, unit))
      .toFixed(unit === 0 ? 0 : 2) + " " + units[unit];
  }

  function directoryStatus(directory) {
    if (!directory) return "Unavailable";

    if (!directory.exists) {
      return directory.parent_writable
        ? "Not created yet; parent folder is writable"
        : "Missing; parent folder is not writable";
    }

    if (!directory.readable || !directory.writable) {
      return "Check read/write permissions";
    }

    return "Readable and writable";
  }

  if (demo) {
    return (
      <AdminCard>
        <h2>Storage &amp; system diagnostics</h2>
        <p>
          Sign in as a Superadmin to view actual server readings.
          Demo mode does not read live storage or create backups.
        </p>
      </AdminCard>
    );
  }

    const worker = snapshot?.deadline_worker;

  const workerTimestamp = value => {
    const time = typeof value === "string"
      ? Date.parse(value)
      : NaN;

    return Number.isFinite(time)
      ? timestamp(time) + " PHT"
      : "No report";
  };

  const missingTables = snapshot?.core_schema?.missing_tables;
  const modules = snapshot?.registered_files?.modules;
  const attachments =
    snapshot?.registered_files?.exemption_attachments;

  return (
    <>
      <AdminCard>
        <div className="superadmin-section-heading">
          <h2>Storage &amp; system diagnostics</h2>
          <AdminButton
            tone="primary"
            disabled={loading}
            onClick={() => setReload(value => value + 1)}
          >
            {loading ? "Checking..." : "Refresh diagnostics"}
          </AdminButton>
        </div>

        {snapshot && (
          <p>
            {snapshot.environment} · Last checked{" "}
            {timestamp(Date.parse(snapshot.checked_at))} PHT
          </p>
        )}

        {loading && <p role="status">Reading server status...</p>}

        {error && (
          <p className="assessment-error" role="alert">
            {error}
            {snapshot ? " Showing the last successful reading." : ""}
          </p>
        )}
      </AdminCard>

      {snapshot && (
        <>
          <div className="admin-grid">
            <AdminCard>
              <h2>Server filesystem</h2>
              <p>
                These readings include other files on the same
                filesystem, not only PAEZ Hub.
              </p>

              <PortalDetails rows={[
                ["Total space", storageBytes(snapshot.disk.total_bytes)],
                ["Used space", storageBytes(snapshot.disk.used_bytes)],
                ["Free space", storageBytes(snapshot.disk.free_bytes)],
                [
                  "Usage",
                  snapshot.disk.used_percent === null
                    ? "Unavailable"
                    : snapshot.disk.used_percent + "%",
                ],
              ]}/>

              {snapshot.disk.available && (
                <progress
                  aria-label="Server filesystem storage used"
                  max={snapshot.disk.total_bytes}
                  value={snapshot.disk.used_bytes}
                />
              )}

              {snapshot.disk.status === "warning" && (
                <p className="assessment-error" role="alert">
                  Storage warning: at least 85% of the filesystem is used.
                </p>
              )}

              {snapshot.disk.status === "critical" && (
                <p className="assessment-error" role="alert">
                  Storage critical: at least 95% of the filesystem is used.
                </p>
              )}

              {!snapshot.disk.available && (
                <p>Filesystem readings are unavailable on this server.</p>
              )}
            </AdminCard>

            <AdminCard>
              <h2>PAEZ Hub registered storage</h2>
              <PortalDetails rows={[
                [
                  "Database allocation, estimated",
                  storageBytes(snapshot.database.estimated_bytes),
                ],
                ["Registered module PDFs", modules?.files ?? "Unavailable"],
                ["Module PDF bytes", storageBytes(modules?.bytes)],
                [
                  "Registered exemption attachments",
                  attachments?.files ?? "Unavailable",
                ],
                [
                  "Attachment bytes",
                  storageBytes(attachments?.bytes),
                ],
              ]}/>
              <p>
                File totals come from database records. They do not
                include unregistered files or replace a physical-file audit.
              </p>
            </AdminCard>
          </div>

          <AdminCard>
            <h2>System diagnostics</h2>
            <PortalDetails rows={[
              [
                "Database connection",
                snapshot.database.connected ? "Connected" : "Unavailable",
              ],
              [
                "Database query response",
                snapshot.database.response_ms + " ms",
              ],
              ["PHP version", snapshot.runtime.php_version],
              ["Operating system", snapshot.runtime.os_family],
              ["Web server", snapshot.runtime.server_software],
              ...Object.entries(snapshot.runtime.extensions || {})
                .map(([name, enabled]) => [
                  "PHP extension: " + name,
                  enabled ? "Available" : "Missing",
                ]),
              [
                "Module storage",
                directoryStatus(snapshot.storage_directories?.modules),
              ],
              [
                "Exemption attachment storage",
                directoryStatus(
                  snapshot.storage_directories?.exemption_attachments
                ),
              ],
              [
                "Core table check",
                !snapshot.core_schema?.checked
                  ? "Unavailable"
                  : Array.isArray(missingTables) && missingTables.length
                    ? "Missing: " + missingTables.join(", ")
                    : "Checked core tables are present",
              ],
              [
                "Deadline worker",
                worker?.message || "Heartbeat status unavailable",
              ],
              [
                "Latest worker heartbeat",
                workerTimestamp(worker?.last_seen_at),
              ],
              [
                "Last successful worker batch",
                workerTimestamp(worker?.last_success_at),
              ],
              [
                "Last worker error",
                workerTimestamp(worker?.last_error_at),
              ],
              [
                "Latest reported batch checked",
                worker?.checked_count ?? "No report",
              ],
              [
                "Latest reported batch submitted",
                worker?.submitted_count ?? "No report",
              ],
              [
                "Latest reported batch errors",
                worker?.failed_count ?? "No report",
              ],
            ]}/>
          </AdminCard>

          <div className="admin-grid">
            <SuperadminBackups demo={demo} />

            <AdminCard>
              <h2>Cloud synchronization</h2>
              <p>Not configured.</p>
              <p>
                Local diagnostics work without a cloud server.
                Cloud capacity and synchronization will appear after
                the cloud service is connected.
              </p>
            </AdminCard>
          </div>
        </>
      )}
    </>
  );
}
function SupportDesk({
  reports,
  setReports,
  log,
  actor,
  accounts,
  initialReport,
  demo = false,
  supportState = {},
}) {
  const [tab, setTab] = React.useState("Reported bugs");
  const [statusFilter, setStatusFilter] = React.useState("");
  const [selected, setSelected] = React.useState(null);
  const [notes, setNotes] = React.useState("");
  const [notesBaseline, setNotesBaseline] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  const [message, setMessage] = React.useState("");
  const saving = React.useRef(false);
  const initialOpened = React.useRef(null);

  const persist = !demo && Boolean(actor);
  const feedback = tab === "Submitted feedback";
  const ticket = reports.find(item => item.id === selected);

  const visible = reports.filter(item =>
    feedback === (item.kind === "Feedback") &&
    (!statusFilter || feedback || item.status === statusFilter)
  );

  function openDetails(id) {
    const item = reports.find(report => report.id === id);
    if (!item || saving.current) return;

    setSelected(id);
    setNotes(item.notes || "");
    setNotesBaseline(item.notes || "");
    setError("");
    setMessage("");
  }

  function closeDetails() {
    if (saving.current) return;
    setSelected(null);
    setError("");
    setMessage("");
  }

  React.useEffect(() => {
    if (!initialReport || initialOpened.current === initialReport) return;

    const item = reports.find(report => report.id === initialReport);
    if (!item) return;

    initialOpened.current = initialReport;
    setTab(item.kind === "Feedback"
      ? "Submitted feedback"
      : "Reported bugs");
    openDetails(item.id);
  }, [initialReport, reports]);

  async function saveChange(item, field, value, expected) {
    if (saving.current || item.kind === "Feedback") return false;

    saving.current = true;
    setBusy(true);
    setError("");
    setMessage("");

    try {
      let savedValue = value;
      let updatedAt = Date.now();

      if (persist) {
        const response = await fetch("/api/support/reports", {
          method: "POST",
          headers: {"Content-Type": "application/json"},
          body: JSON.stringify({
            action: "update",
            id: item.id,
            field,
            value,
            expected_value: expected,
          }),
        });

        const data = await response.json();

        if (!response.ok || data.id !== item.id) {
          throw new Error(data.error || "Could not update the report.");
        }

        savedValue = data.value;
        updatedAt = Date.parse(
          data.updated_at.replace(" ", "T") + "+08:00"
        );
      }

      setReports(items => items.map(report => {
        if (report.id !== item.id) return report;

        const updated = {
          ...report,
          [field]: savedValue,
          updatedAt,
        };

        if (field === "status" && report.status !== savedValue) {
          updated.statusUpdates = [
            ...(report.statusUpdates || []),
            {
              status: savedValue,
              time: updatedAt,
              by: accounts[actor]?.name || "Superadmin",
            },
          ];
        }

        return updated;
      }));

      log(
        field === "status" ? "Updated issue status" : "Updated issue notes",
        item.summary
      );

      setMessage(field === "status" ? "Status updated." : "Notes saved.");
      return true;
    } catch (error) {
      setError(error.message || "Could not update the report.");
      return false;
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }

  async function reloadSavedNotes() {
    if (!ticket || saving.current) return;

    if (!persist) {
      setNotes(ticket.notes || "");
      setNotesBaseline(ticket.notes || "");
      setError("");
      return;
    }

    saving.current = true;
    setBusy(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/support/reports", {
        cache: "no-store",
      });
      const data = await response.json();

      if (!response.ok || !Array.isArray(data.reports)) {
        throw new Error(data.error || "Could not reload the report.");
      }

      const loaded = data.reports.map(normalizeSupportReport);
      const latest = loaded.find(item => item.id === ticket.id);

      if (!latest) throw new Error("Report not found.");

      setReports(loaded);
      setNotes(latest.notes);
      setNotesBaseline(latest.notes);
      setMessage("Saved notes reloaded.");
    } catch (error) {
      setError(error.message || "Could not reload the report.");
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }

  return <AdminCard>
    <h2>Support and feedback</h2>

    <SpecTabs
      tabs={["Reported bugs", "Submitted feedback"]}
      active={tab}
      onChange={value => {
        if (busy) return;
        setTab(value);
        setSelected(null);
        setError("");
        setMessage("");
      }}
    />

    {!demo && supportState.loading &&
      <p role="status">Loading support reports...</p>}

    {!demo && supportState.error &&
      <p className="assessment-error" role="alert">
        {supportState.error}
      </p>}

    {!ticket && error &&
      <p className="assessment-error" role="alert">{error}</p>}

    {!ticket && message && <p role="status">{message}</p>}

    {!feedback && (
      <AdminField label="Status filter">
        <select
          value={statusFilter}
          onChange={event => setStatusFilter(event.target.value)}
        >
          <option value="">All statuses</option>
          {["Open", "In Progress", "Resolved"].map(value =>
            <option key={value}>{value}</option>
          )}
        </select>
      </AdminField>
    )}

    <SpecDialog
      open={Boolean(ticket)}
      onClose={closeDetails}
      title={ticket?.summary}
    >
      {ticket && (
        <form key={ticket.id} onSubmit={async event => {
          event.preventDefault();

          if (await saveChange(ticket, "notes", notes, notesBaseline)) {
            setNotesBaseline(notes);
          }
        }}>
          <div className="superadmin-modal-card">
            <p style={{whiteSpace: "pre-wrap"}}>{ticket.description}</p>
            <p>{ticket.device}</p>

            {ticket.kind !== "Feedback" && (
              <AdminField label="Resolution notes">
                <textarea
                  name="notes"
                  maxLength={500}
                  value={notes}
                  disabled={busy}
                  onChange={event => setNotes(event.target.value)}
                />
              </AdminField>
            )}
          </div>

          {error &&
            <p className="assessment-error" role="alert">{error}</p>}
          {message && <p role="status">{message}</p>}

          <div className="admin-buttons">
            {ticket.kind !== "Feedback" && <>
              <AdminButton type="submit" tone="primary" disabled={busy}>
                {busy ? "Please wait..." : "Save notes"}
              </AdminButton>
              <AdminButton
                tone="plain"
                disabled={busy}
                onClick={reloadSavedNotes}
              >
                Reload saved notes
              </AdminButton>
            </>}

            <AdminButton
              tone="plain"
              disabled={busy}
              onClick={closeDetails}
            >
              Close details
            </AdminButton>
          </div>
        </form>
      )}
    </SpecDialog>

    <SpecTable
      headers={feedback
        ? ["Feedback", "Role", "Section", "Rating", "Comment",
           "Submitted", "Actions"]
        : ["Ticket", "Reporter", "Environment", "Summary",
           "Submitted", "Status", "Actions"]}
      rows={visible.map(item => feedback
        ? [
            item.id,
            item.summary,
            item.role,
            item.section || "-",
            item.rating ? item.rating + " / 5" : "-",
            item.description,
            timestamp(item.time),
            <SuperadminActions
              label={"Actions for " + item.summary}
              actions={["View details"]}
              actionDisabled={() => busy}
              onSelect={() => openDetails(item.id)}
            />,
          ]
        : [
            item.id,
            "BUG-" + String(item.number).padStart(3, "0"),
            item.reporter + " · " + item.role,
            item.environment,
            item.summary,
            timestamp(item.time),
            item.status,
            <SuperadminActions
              label={"Actions for " + item.summary}
              actions={[
                "View details",
                ...["Open", "In Progress", "Resolved"]
                  .filter(value => value !== item.status)
                  .map(value => "Set to " + value),
              ]}
              actionDisabled={() => busy}
              onSelect={action => {
                if (action === "View details") {
                  openDetails(item.id);
                } else {
                  saveChange(
                    item,
                    "status",
                    action.slice(7),
                    item.status
                  );
                }
              }}
            />,
          ]
      )}
      empty={!demo && (supportState.loading || supportState.error)
        ? <p>Support reports are not available yet.</p>
        : <EmptyState kind="support"/>}
    />
  </AdminCard>;
}