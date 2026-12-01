const schoolGrades = ["Grade 11","Grade 12"];
const schoolStrands = ["STEM","ABM","HUMSS","TVL"];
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
const personNamePattern = /^[A-Za-zÑñ][A-Za-zÑñ -]{0,98}$/;
const recoveryPattern = /^[A-Za-zÑñ][A-Za-zÑñ ]{0,98}$/;
const normalizeRecovery = value=>value.trim().toLowerCase();
const dayMs = 86400000;
const assessmentTypes = ["Formative Quiz","Summative Test","Long Quiz","Diagnostic Pre-Test","Quarter / Periodical Exam","Midterm Exam","Final Exam","Review / Practice Drill"];
const questionTypes = {"single":"Multiple choice","boolean":"True or false","text":"Fill in the blank","multiple":"Multiple response"};
const classTitle = entry=>entry ? entry.slice(1,3).join(" · ") : "";
const timestamp = value=>new Intl.DateTimeFormat("en-PH",{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Manila"}).format(new Date(value));
const scheduleTime = value=>Date.parse(value+"+08:00");
const validWindow = (start,end)=>Number.isFinite(scheduleTime(start)) && scheduleTime(end)>scheduleTime(start);
function classLifecycle(entry,now=Date.now()) {
  const details=entry[5];
  if(details.purged)return "Purged";
  if(details.deletedAt) return now-details.deletedAt>=30*dayMs ? "Purged" : "Deleted";
  if(details.archivedAt || now-details.createdAt>=180*dayMs) return "Archived";
  return "Active";
}
function ClassTarget({classes,value,onChange}) {
  const rows=classes.map((entry,index)=>({index,grade:entry[5].grade,strand:entry[5].strand,subject:entry[1],section:entry[2],eligible:classLifecycle(entry)==="Active"})).filter(row=>row.eligible);
  const selected=rows.find(row=>row.index===value);
  const fields=["grade","strand","subject","section"];
  return <div className="assessment-question-fields">{fields.map((field,index)=>{
    const previous=fields.slice(0,index);
    const options=rows.filter(row=>previous.every(key=>row[key]===selected?.[key]));
    return <AdminField key={field} label={["Grade level","Strand","Subject","Section"][index]}>
      <select required value={selected?.[field] ?? ""} onChange={event=>{
        const match=options.find(row=>row[field]===event.target.value);
        if(match)onChange(match.index);
      }}>
        <option value="" disabled>Select {field}</option>
        {[...new Set(options.map(row=>row[field]))].map(option=><option key={option}>{option}</option>)}
      </select>
    </AdminField>;
  })}</div>;
}
function ScheduleFields({start,end,onStart,onEnd}) {
  return <><AdminField label="Start date and time (PHT)" name="start" type="datetime-local" required value={start} onChange={onStart}/>
    <AdminField label="End date and time (PHT)" name="end" type="datetime-local" required value={end} onChange={onEnd}/></>;
}
function PasswordChecklist({value}) {
  return <ul className="password-checklist" aria-label="Password requirements">{passwordRules.map(([label,test])=>{
    const met=test(value);
    return <li key={label} data-met={met}><span className="password-requirement-icon" aria-hidden="true">{met ? "✓" : ""}</span>
      <span>{label}<span className="visually-hidden">{met ? " (met)" : " (not met)"}</span></span></li>;
  })}</ul>;
}
function SignupForm({className,onBack,onCreate,invite}) {
  const [fields,setFields]=React.useState({first:"",middle:"",last:"",lrn:"",email:invite?.email || "",password:""});
  const [recovery,setRecovery]=React.useState(()=>securityQuestions.slice(0,3).map(()=>({question:"",answer:""})));
  const [touched,setTouched]=React.useState({});
  const [submitTried,setSubmitTried]=React.useState(false);
  const [reviewed,setReviewed]=React.useState(false);
  const [readEnd,setReadEnd]=React.useState(false);
  const [accepted,setAccepted]=React.useState(false);
  const [error,setError]=React.useState("");
  const [busy,setBusy]=React.useState(false);
  const terms=React.useRef(null);
  const termsCopy=React.useRef(null);
  const errors={
    first:personNamePattern.test(fields.first.trim()) ? "" : "Enter 1–99 letters. Spaces and hyphens are allowed.",
    middle:!fields.middle || /^[A-Za-zÑñ]{1,2}$/.test(fields.middle) ? "" : "Enter one or two letters.",
    last:personNamePattern.test(fields.last.trim()) ? "" : "Enter 1–99 letters. Spaces and hyphens are allowed.",
    lrn:invite || /^[0-9]{12}$/.test(fields.lrn) ? "" : "Enter exactly 12 digits.",
    email:gmailPattern.test(fields.email.trim()) ? "" : "Enter an address ending in @gmail.com.",
    password:passwordRules.every(([,pass])=>pass(fields.password)) ? "" : "Meet all password requirements."
  };
  function field(key,label,props={}) {
    const warning=(submitTried || touched[key]) && errors[key];
    return <div className="spec-form-field"><AdminField label={label} {...props} value={fields[key]} onBlur={()=>setTouched(previous=>({...previous,[key]:true}))}
      onChange={event=>setFields(previous=>({...previous,[key]:key==="lrn" ? event.target.value.replace(/\D/g,"").slice(0,12) : event.target.value}))}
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
    if(Object.values(errors).some(Boolean) || !accepted || recovery.some(item=>!item.question || !recoveryPattern.test(item.answer.trim()))) return;
    setBusy(true);
    try { setError(await onCreate(fields,recovery) || ""); }
    catch { setError("Account setup is unavailable. Try again."); }
    finally { setBusy(false); }
  }
  return <div className={className+" signup-spec"} data-name="SignupForm">
    <AdminButton tone="admin-back" onClick={onBack}>‹ Back to sign-in</AdminButton>
    <h1>{invite ? "Set up your "+invite.role+" account" : "Create your account"}</h1>
    <form className="spec-form" onSubmit={submit} noValidate>
      <fieldset className="spec-form"><legend>{invite ? "Staff identity" : "Student identity"}</legend>
        {field("first","First name",{maxLength:99,autoComplete:"given-name"})}
        {field("middle","Middle initial (optional)",{maxLength:2})}
        {field("last","Last name",{maxLength:99,autoComplete:"family-name"})}
        {!invite && field("lrn","Learner Reference Number (LRN)",{inputMode:"numeric",maxLength:12})}
        {field("email","Gmail address",{type:"email",autoComplete:"email",readOnly:Boolean(invite)})}
        {field("password","Password",{type:"password",autoComplete:"new-password"})}
        <PasswordChecklist value={fields.password}/>
      </fieldset>
      <fieldset className="spec-form"><legend>Security questions</legend>
        {recovery.map((item,index)=><div key={index} className="spec-form">
          <AdminField label={"Security question "+(index+1)}><select value={item.question} onChange={event=>updateRecovery(index,{question:event.target.value})}>
            <option value="">Choose a question</option>{securityQuestions.map(question=><option key={question} disabled={recovery.some((other,i)=>i!==index&&other.question===question)}>{question}</option>)}
          </select></AdminField>
          {submitTried && !item.question && <small className="assessment-error">Choose a security question.</small>}
          <AdminField label={"Answer "+(index+1)} type="password" maxLength={99} value={item.answer} onChange={event=>updateRecovery(index,{answer:event.target.value})}/>
          {submitTried && !recoveryPattern.test(item.answer.trim()) && <small className="assessment-error">Enter 1–99 letters and spaces.</small>}
        </div>)}
      </fieldset>
      <div className="signup-consent">
        <AdminButton tone="soft" aria-haspopup="dialog" onClick={()=>{
          terms.current.showModal();
          const copy=termsCopy.current;
          if(copy.scrollHeight<=copy.clientHeight+2)setReadEnd(true);
        }}>Read Terms and Privacy Notice</AdminButton>
        <label className="spec-choice"><input type="checkbox" checked={accepted} disabled={!reviewed} aria-describedby={reviewed ? undefined : "signup-consent-help"} onChange={event=>setAccepted(event.target.checked)}/>
          <span>I agree to the Terms and Privacy Notice</span>
        </label>
        {!reviewed && <small id="signup-consent-help">Read the notice to enable this checkbox.</small>}
        {submitTried && !accepted && <small className="assessment-error" role="alert">Accept the notice to continue.</small>}
      </div>
      {error && <p className="assessment-error" role="alert">{error}</p>}
      <AdminButton tone="primary" type="submit" disabled={busy}>{invite ? "Create staff account" : "Create student account"}</AdminButton>
    </form>
    <dialog className="admin-dialog spec-terms" ref={terms} aria-labelledby="signup-notice-title">
      <h2 id="signup-notice-title">Terms and Privacy Notice</h2>
      <div ref={termsCopy} tabIndex={0} className="spec-terms-copy" onScroll={event=>{
        const {scrollTop,clientHeight,scrollHeight}=event.currentTarget;
        if(scrollTop+clientHeight>=scrollHeight-2)setReadEnd(true);
      }}>
        <h3>Preview use</h3><p>This preview is for evaluating PAEZ Hub workflows. Use sample information when testing registration, assessments, and classroom features.</p>
        <h3>Account details</h3><p>Your name, LRN, and email identify your account within this preview session. Your password and recovery answers are used to verify access to the account.</p>
        <h3>Classroom activity</h3><p>Teachers use your submissions and results to review classroom work. Superadmins can review issue reports and manage account and class status.</p>
        <h3>Online services</h3><p>School-approved policies and online email verification will be provided by the deployed service. Preview data is cleared when the page reloads.</p>
      </div>
      <div className="admin-buttons"><AdminButton onClick={()=>terms.current.close()}>Close</AdminButton><AdminButton tone="primary" disabled={!readEnd} onClick={()=>{setReviewed(true);terms.current.close();}}>I’ve read the notice</AdminButton></div>
    </dialog>
  </div>;
}
function AccountRecovery({accounts,role,onReset,onCancel}) {
  const [email,setEmail]=React.useState("");
  const [selected,setSelected]=React.useState("");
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
      if(!gmailPattern.test(address) || !match?.recovery?.length || match.role!==role || match.deletedAt || match.suspended)return setError("Enter the Gmail address for an active account with recovery questions.");
      setSelected(address);
      return;
    }
    const form=new FormData(event.currentTarget);
    if(!passwordRules.every(([,test])=>test(password)))return setError("Meet all password requirements.");
    if(password!==form.get("confirm"))return setError("The passwords must match.");
    setBusy(true);
    try {
      const answers=await Promise.all(account.recovery.map((item,index)=>staffPasswordDigest(normalizeRecovery(form.get("answer-"+index)),account.salt)));
      if(answers.some((digest,index)=>digest!==account.recovery[index].digest))return setError("One or more recovery answers do not match.");
      await onReset(selected,password);
    } catch {setError("Password reset failed. Try again.");}
    finally {setBusy(false);}
  }
  return <form className="spec-form spec-dialog-body" onSubmit={submit}>
    <h2>Reset password</h2>
    {!account ? <AdminField label="Gmail address" type="email" required value={email} onChange={event=>setEmail(event.target.value)}/> : <>
      {account.recovery.map((item,index)=><AdminField key={item.question} label={item.question} name={"answer-"+index} maxLength={99} required/>)}
      <AdminField label="New password" type="password" autoComplete="new-password" value={password} onChange={event=>setPassword(event.target.value)} required/>
      <PasswordChecklist value={password}/>
      <AdminField label="Confirm password" name="confirm" type="password" autoComplete="new-password" required/>
    </>}
    {error && <p className="assessment-error" role="alert">{error}</p>}
    <div className="admin-buttons"><AdminButton disabled={busy} onClick={onCancel}>Back to sign-in</AdminButton>
      <AdminButton type="submit" tone="primary" disabled={busy}>{account ? "Reset password" : "Continue"}</AdminButton></div>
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
    <div className="admin-buttons"><AdminButton tone="soft" onClick={onClose}>Cancel</AdminButton><AdminButton type="submit" tone="primary">Send report</AdminButton></div>
  </form>;
}

function CreateClassForm({classes,onCancel,onCreate}) {
  const [error,setError]=React.useState("");
  return <form className="spec-form" onSubmit={event=>{
    event.preventDefault();
    const values=Object.fromEntries(new FormData(event.currentTarget));
    const subject=values.subject.trim(), section=values.section.trim();
    if(!subject || !section || values.end<=values.start) return setError("Enter a subject and section, and set the end time after the start time.");
    if(classes.some(entry=>classLifecycle(entry)!=="Purged" && [entry[1],entry[2],entry[5].grade,entry[5].strand].join("|").toLowerCase()===[subject,section,values.grade,values.strand].join("|").toLowerCase())) return setError("This class already exists.");
    onCreate([subject.split(/\s+/).slice(0,2).map(word=>word[0]).join("").toUpperCase(),subject,section,crypto.randomUUID(),0,{...values,createdAt:Date.now()}]);
  }}>
    <h2 id="admin-dialog-title">Create class</h2>
    <AdminField label="Grade level"><select name="grade">{schoolGrades.map(grade=><option key={grade}>{grade}</option>)}</select></AdminField>
    <AdminField label="Strand"><select name="strand">{schoolStrands.map(strand=><option key={strand}>{strand}</option>)}</select></AdminField>
    <AdminField label="Subject name" name="subject" maxLength={99} required/>
    <AdminField label="Section" name="section" pattern="[A-Za-z0-9 ]+" maxLength={40} required/>
    <AdminField label="Description"><textarea name="description" maxLength={500}/></AdminField>
    <AdminField label="Day"><select name="day">{["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"].map(day=><option key={day}>{day}</option>)}</select></AdminField>
    <AdminField label="Start time" name="start" type="time" required/>
    <AdminField label="End time" name="end" type="time" required/>
    {error && <p role="alert" className="assessment-error">{error}</p>}
    <div className="admin-buttons"><AdminButton onClick={onCancel}>Cancel</AdminButton><AdminButton type="submit" tone="primary">Create class</AdminButton></div>
  </form>;
}

function AccessCodeForm({classes,subject,onCancel,onGenerate,initialKind="pin"}) {
  const [target,setTarget]=React.useState(subject);
  const [error,setError]=React.useState("");
  return <form className="spec-form" onSubmit={event=>{
    event.preventDefault();
    const values=new FormData(event.currentTarget);
    if(!validWindow(values.get("start"),values.get("end"))) return setError("End time must be after start time.");
    if(!onGenerate({subject:target,kind:values.get("kind"),start:scheduleTime(values.get("start")),end:scheduleTime(values.get("end"))})) setError("No code is available for this class and time window.");
  }}>
    <h2 id="admin-dialog-title">Generate access code</h2>
    <ClassTarget classes={classes} value={target} onChange={setTarget}/>
    <AdminField label="Code type"><select name="kind" defaultValue={initialKind}><option value="pin">Classroom session PIN</option><option value="makeup">Single-use makeup token</option></select></AdminField>
    <ScheduleFields/>
    {error && <p role="alert" className="assessment-error">{error}</p>}
    <div className="admin-buttons"><AdminButton onClick={onCancel}>Cancel</AdminButton><AdminButton type="submit" tone="primary">Generate code</AdminButton></div>
  </form>;
}

const assessmentPoints = (assessment,question)=>Number(assessment.scoring==="uniform" ? assessment.uniformPoints : question.points)||0;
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
function AssessmentAttempt({assessment,onComplete}) {
  const [questions]=React.useState(()=>(assessment.shuffleQuestions ? shuffle(assessment.questions) : assessment.questions).map(question=>{
    const options=question.choices.map((label,index)=>({label,value:assessmentChoices[index]}));
    return {...question,options:assessment.shuffleChoices ? shuffle(options) : options};
  }));
  const [deadline]=React.useState(()=>Math.min(assessment.closing,assessment.asynchronous ? Date.now()+60000*Number(assessment.minutes) : Infinity));
  const [remaining,setRemaining]=React.useState(()=>Math.max(0,Math.ceil((deadline-Date.now())/1000)));
  const [index,setIndex]=React.useState(0);
  const [responses,setResponses]=React.useState({});
  const finished=React.useRef(false);
  const question=questions[index];
  const value=responses[question.id] ?? (question.kind==="multiple" ? [] : "");
  const answered=Array.isArray(value) ? value.length>0 : Boolean(value.trim());
  function finish(expired) {
    if(finished.current)return;
    finished.current=true;
    const score=questions.reduce((sum,item)=>{
      const response=responses[item.id];
      const correct=Array.isArray(item.answer) ? response?.length===item.answer.length && item.answer.every(choice=>response.includes(choice)) :
        item.kind==="text" ? response?.trim().toLowerCase()===item.answer.trim().toLowerCase() : response===item.answer;
      return sum+(correct ? assessmentPoints(assessment,item) : 0);
    },0);
    onComplete({score,total:questions.reduce((sum,item)=>sum+assessmentPoints(assessment,item),0),expired});
  }
  React.useEffect(()=>{
    const timer=setInterval(()=>setRemaining(Math.max(0,Math.ceil((deadline-Date.now())/1000))),250);
    return ()=>clearInterval(timer);
  },[deadline]);
  React.useEffect(()=>{if(remaining===0)finish(true);},[remaining]);
  const respond=answer=>setResponses(previous=>({...previous,[question.id]:answer}));
  return <section className="spec-form">
    <h2>{assessment.title}</h2>
    <p>Question {index+1} of {questions.length} · {assessmentPoints(assessment,question)} points</p>
    <p role="timer">{Math.floor(remaining/60)}:{String(remaining%60).padStart(2,"0")} remaining</p>
    <fieldset className="spec-form"><legend>{question.prompt}</legend>
      {question.kind==="text" ? <AdminField label="Your answer" value={value} onChange={event=>respond(event.target.value)}/> : question.options.map(option=><label key={option.value} className="spec-choice">
        <input name={"response-"+question.id} type={question.kind==="multiple" ? "checkbox" : "radio"} checked={Array.isArray(value) ? value.includes(option.value) : value===option.value}
          onChange={event=>respond(Array.isArray(value) ? event.target.checked ? [...value,option.value] : value.filter(choice=>choice!==option.value) : option.value)}/> <span>{option.label}</span>
      </label>)}
    </fieldset>
    <div className="admin-buttons">
      {index>0 && <AdminButton onClick={()=>setIndex(index-1)}>Previous</AdminButton>}
      <AdminButton tone="primary" disabled={!answered || !remaining} onClick={()=>Date.now()>=deadline ? finish(true) : index===questions.length-1 ? finish(false) : setIndex(index+1)}>{index===questions.length-1 ? "Submit assessment" : "Next question"}</AdminButton>
    </div>
  </section>;
}

function MaterialDownload({file}) {
  const [url,setUrl]=React.useState("");
  React.useEffect(()=>{
    const next=URL.createObjectURL(file);
    setUrl(next);
    return ()=>URL.revokeObjectURL(next);
  },[file]);
  return <a className="admin-button soft" href={url || undefined} download={file.name}>{file.name}</a>;
}
function StudentSchoolwork({catalog,memberships,assessments,materials,results,makeup,clock,onStart,showEmpty}) {
  const classes=memberships.filter(index=>["Active","Archived"].includes(classLifecycle(catalog[index],clock)));
  if(!classes.length)return showEmpty ? <p className="student-class-work">Join a class to see its materials and assessments.</p> : null;
  return <section className="spec-form student-class-work" aria-label="Published class work">
    {classes.map(index=><section key={catalog[index][3]} className="spec-form student-class-work-card">
      <h3>{classTitle(catalog[index])}</h3>
      {materials.filter(item=>item.subject===index && item.visible && item.files?.length).map(item=><div className="spec-form" key={item.title}>
        <strong>{item.title}</strong>{item.description && <p>{item.description}</p>}
        {item.files.map((file,i)=><MaterialDownload key={i} file={file}/>)}
      </div>)}
      {assessments.filter(item=>item.subject===index && item.state==="Published").map(item=>{
        const closing=Math.max(scheduleTime(item.end),makeup[index] || 0);
        const active=classLifecycle(catalog[index],clock)==="Active" && clock>=scheduleTime(item.start) && clock<closing;
        const result=results[item.id];
        return <div className="spec-form" key={item.id}><strong>{item.title}</strong><p>{timestamp(scheduleTime(item.start))} – {timestamp(closing)} PHT</p>
          {item.instructions && <p>{item.instructions}</p>}
          {result ? <p>Score: {result.score}/{result.total}{result.expired && " · Submitted when time expired"}</p> :
            <AdminButton tone="primary" disabled={!active} onClick={()=>onStart(item)}>{active ? "Start assessment" : clock<scheduleTime(item.start) ? "Scheduled" : "Closed"}</AdminButton>}
        </div>;
      })}
    </section>)}
  </section>;
}

function ActivityLog({logs,catalog,accounts,reports,clock}) {
  const [filter,setFilter]=React.useState({search:"",role:"",environment:"",from:"",to:""});
  const update=(field,value)=>setFilter(previous=>({...previous,[field]:value}));
  const visible=logs.filter(item=>(!filter.role || item.role===filter.role) && (!filter.environment || item.environment===filter.environment) &&
    (!filter.from || item.time>=scheduleTime(filter.from+"T00:00")) && (!filter.to || item.time<scheduleTime(filter.to+"T00:00")+dayMs) &&
    [item.name,item.action,item.detail].join(" ").toLowerCase().includes(filter.search.trim().toLowerCase()));
  return <AdminCard>
    <h2>System activity</h2>
    <AdminStats values={[
      ["Active users",Object.values(accounts).filter(account=>!account.suspended&&!account.deletedAt&&!account.purged).length],
      ["Active classes",catalog.filter(entry=>classLifecycle(entry,clock)==="Active").length],
      ["Open issue reports",reports.filter(item=>item.kind!=="Feedback"&&item.status!=="Resolved").length],
      ["Archived classes",catalog.filter(entry=>classLifecycle(entry,clock)==="Archived").length]
    ]}/>
    <div className="spec-filter">
      <AdminField label="Search by user or action" value={filter.search} onChange={event=>update("search",event.target.value)}/>
      <AdminField label="Role"><select value={filter.role} onChange={event=>update("role",event.target.value)}><option value="">All</option>{["Student","Admin","Superadmin","System"].map(role=><option key={role}>{role}</option>)}</select></AdminField>
      <AdminField label="Environment"><select value={filter.environment} onChange={event=>update("environment",event.target.value)}><option value="">All</option><option>Local preview</option><option>Cloud</option></select></AdminField>
      <AdminField label="From date" type="date" value={filter.from} onChange={event=>update("from",event.target.value)}/>
      <AdminField label="To date" type="date" value={filter.to} onChange={event=>update("to",event.target.value)}/>
    </div>
    <SpecTable headers={["Timestamp (PHT)","User and role","Action","Environment"]} rows={visible.map(item=>[item.id,timestamp(item.time),item.name+" · "+item.role,item.action+(item.detail ? " · "+item.detail : ""),item.environment])} empty="No activity matches these filters."/>
  </AdminCard>;
}

function SpecTable({headers,rows,empty}) {
  if(!rows.length)return <p>{empty}</p>;
  return <div className="admin-record-scroll" tabIndex={0} role="region" aria-label={headers.join(", ")}><table className="admin-table spec-table">
    <thead><tr>{headers.map(header=><th key={header} scope="col">{header}</th>)}</tr></thead>
    <tbody>{rows.map(([key,...cells])=><tr key={key}>{cells.map((value,index)=>index===0 ? <th key={index} scope="row">{value}</th> : <td key={index}>{value}</td>)}</tr>)}</tbody>
  </table></div>;
}
function SpecTabs({tabs,active,onChange}) {
  return <div className="admin-tabs">{tabs.map(tab=><AdminButton key={tab} tone={active===tab ? "primary" : "soft"} aria-pressed={active===tab} onClick={()=>onChange(tab)}>{tab}</AdminButton>)}</div>;
}
function SpecDialog({open,onClose,title,busy=false,children}) {
  const ref=React.useRef(null);
  const titleId=React.useId();
  React.useEffect(()=>{
    const dialog=ref.current;
    if(open && !dialog.open)dialog.showModal();
    if(!open && dialog.open)dialog.close();
  },[open]);
  return <dialog className="admin-dialog superadmin-modal" ref={ref} aria-labelledby={titleId} onCancel={event=>{event.preventDefault();onClose();}}>
    {open && <><SuperadminModalClose onClose={onClose} disabled={busy}/><h2 id={titleId}>{title}</h2>{children}</>}
  </dialog>;
}

const studentClassFilters = [
  ["grade","Grade level",entry=>entry[5].grade],
  ["strand","Strand",entry=>entry[5].strand],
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
      (filter==="Students" && item.role==="Student" && [item.name,email,item.lrn].join(" ").toLowerCase().includes(query) &&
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
      const next=action==="Purge immediately" ? {purged:true} :
        action==="Delete account" ? {...current,deletedAt:Date.now()} :
        action==="Restore account" ? {...current,deletedAt:null} :
        action==="Demote access" ? {...current,role:current.role==="Superadmin" ? "Admin" : "Student"} :
        {...current,suspended:action==="Suspend account"};
      return {...items,[email]:next};
    });
    log(action,account.name);
    setPending(null);
  }
  return <AdminCard>
    <h2>People directory</h2>
    <SpecTabs tabs={tabs} active={filter} onChange={value=>{setFilter(value);setPending(null);}}/>
    {filter==="Students" && <div className="spec-form">
      <div className="spec-filter">
        <AdminField label="Search students" type="search" placeholder="Name, email, or LRN" value={studentSearch} onChange={event=>setStudentSearch(event.target.value)}/>
        {studentClassFilters.map(([key,label,read],index)=>{
          const previous=studentClassFilters.slice(0,index);
          const options=directoryClasses.filter(({entry})=>previous.every(([parent,,readParent])=>!classFilters[parent] || readParent(entry)===classFilters[parent])).map(({entry})=>read(entry));
          return <AdminField label={label} key={key}><select value={classFilters[key] || ""} onChange={event=>setClassFilters({
            ...Object.fromEntries(previous.map(([parent])=>[parent,classFilters[parent]])),[key]:event.target.value
          })}>
            <option value="">All {label.toLowerCase()}s</option>
            {[...new Set(options)].sort((a,b)=>a.localeCompare(b)).map(option=><option key={option}>{option}</option>)}
          </select></AdminField>;
        })}
      </div>
      <div className="admin-buttons">
        <p role="status">{visible.length} {visible.length===1 ? "student" : "students"}</p>
        {(hasClassFilters || studentSearch) && <AdminButton tone="soft" onClick={()=>{setClassFilters({});setStudentSearch("");}}>Clear filters</AdminButton>}
      </div>
    </div>}
    <SpecDialog open={Boolean(pending)} onClose={()=>!busy && setPending(null)} title={pending?.action} busy={busy}>
      {pending && <form onSubmit={apply}><div className="superadmin-modal-card"><p>{accounts[pending.email]?.name}</p>
      {pending.action==="Demote access" && <AdminField label="Re-enter your password" name="password" type="password" required/>}
      {pending.action==="Delete account" && <p>The account can be restored for 30 days.</p>}
      {pending.action==="Purge immediately" && <p>This permanently removes the account from the preview.</p>}
      {error && <p className="assessment-error" role="alert">{error}</p>}</div>
      <div className="admin-buttons"><AdminButton disabled={busy} type="submit" tone="primary">Confirm</AdminButton><AdminButton disabled={busy} onClick={()=>setPending(null)}>Cancel</AdminButton></div>
      </form>}
    </SpecDialog>
    <SpecTable headers={["Full name","ID / LRN","Email","Role","Status","Actions"]} rows={visible.map(([email,item])=>{
      const actions=item.deletedAt ? ["Restore account","Purge immediately"] : item.role!=="Student" ? ["Demote access"] : [item.suspended?"Resume account":"Suspend account","Delete account"];
      return [email,item.name,item.lrn || "—",email,item.role,item.deletedAt ? "Deleted" : item.suspended ? "Suspended" : "Active",
        email===actor ? "Current account" : <SuperadminActions label={"Actions for "+item.name} actions={actions} onSelect={action=>select(email,action)}/>];
    })} empty={filter==="Students" ? "No students match the selected filters." : "No accounts in this view."}/>
  </AdminCard>;
}

function csvCell(value) {
  const text=String(value);
  return '"'+(/^[\s]*[=+@-]/.test(text) ? "'" : "")+text.replaceAll('"','""')+'"';
}
function downloadClassRecords(entry,format,records,accounts) {
  const rows=[["Class","Learner","LRN","Assessment","Score","Total"],...records.map(({student,title,result})=>[
    classTitle(entry),accounts[student]?.name || "Demo student",accounts[student]?.lrn || "",title,result.score,result.total
  ])];
  const url=URL.createObjectURL(new Blob([rows.map(row=>row.map(csvCell).join(",")).join("\r\n")],{type:"text/csv;charset=utf-8"}));
  const anchor=document.createElement("a");
  anchor.href=url; anchor.download=format+"-preview-"+entry[3]+".csv"; anchor.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function ClassArchive({catalog,setCatalog,clock,log,results={},assessments=[],accounts={}}) {
  const [view,setView]=React.useState("Active");
  const [pending,setPending]=React.useState(null);
  const visible=catalog.filter(entry=>classLifecycle(entry,clock)===view);
  function apply() {
    const {entry,action}=pending;
    const now=Date.now();
    setCatalog(items=>items.map(item=>item[3]!==entry[3] ? item : [...item.slice(0,5),
      action==="Delete class" ? {...item[5],deletedAt:now} :
      action==="Archive class" ? {...item[5],archivedAt:now} :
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
      <AdminButton tone="primary" onClick={apply}>Confirm</AdminButton><AdminButton onClick={()=>setPending(null)}>Cancel</AdminButton></div>
    </SpecDialog>
    <SpecTable headers={["Class and section","Grade and strand","Faculty","Status","Archive timing","Actions"]} empty="No classes in this view." rows={visible.map(entry=>{
      const details=entry[5];
      const timing=view==="Active" ? "Auto-archives in "+Math.ceil((details.createdAt+180*dayMs-clock)/dayMs)+" days" :
        view==="Deleted" ? "Purges in "+Math.ceil((details.deletedAt+30*dayMs-clock)/dayMs)+" days" : "Read-only";
      const exportRecords=format=>{
        const classIndex=catalog.indexOf(entry);
        const records=Object.entries(results).flatMap(([student,submissions])=>assessments.filter(item=>item.subject===classIndex&&submissions[item.id]).map(item=>({student,title:item.title,result:submissions[item.id]})));
        downloadClassRecords(entry,format,records,accounts);
      };
      const actions=view==="Active" ? ["Archive class","Delete class"] : ["Restore to active","Export SF5 preview CSV","Export SF10 preview CSV"];
      return [entry[3],classTitle(entry),details.grade+" · "+details.strand,details.faculty || "Faculty",view,timing,
        <SuperadminActions label={"Actions for "+classTitle(entry)} actions={actions} onSelect={action=>{
          if(action.startsWith("Export "))exportRecords(action.split(" ")[1]);
          else setPending({entry,action});
        }}/>];
    })}/>
  </AdminCard>;
}

function InfrastructureSettings({kind,sync,backup,onBackup}) {
  const cloud=kind==="Cloud & Storage";
  return <>
    <div className="admin-grid">
      <AdminCard><h2>Storage monitor</h2><p>{cloud ? "Cloud vault" : "Local Mini PC"} · Preview snapshot</p>
        <label>Capacity used <progress max="100" value={cloud ? 58 : 32}/></label><p>{cloud ? "2.90 GB of 5.00 GB" : "40.96 GB of 128 GB"}</p><p>Live storage update unavailable in preview.</p></AdminCard>
      <AdminCard><div className="superadmin-section-heading"><h2>Backup and sync</h2><SuperadminActions label="Actions for backup and sync" actions={["Run preview backup"]} onSelect={onBackup}/></div><p>{backup ? "Preview backup recorded" : "No backup recorded in this preview"}</p>
        {backup && <p>{timestamp(backup.time)} PHT · {backup.count} records queued for sync</p>}
        <p>{sync.pending} pending records</p></AdminCard>
    </div>
    <AdminCard><h2>System diagnostics</h2><p>Under evaluation</p><ul><li>Web server and database health</li><li>Local router and captive portal</li><li>Cloud API latency</li></ul></AdminCard>
  </>;
}
function SupportDesk({reports,setReports,log}) {
  const tabs=["Reported bugs","Submitted feedback"];
  const [tab,setTab]=React.useState(tabs[0]);
  const [status,setStatus]=React.useState("");
  const [selected,setSelected]=React.useState(null);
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
          <AdminButton onClick={()=>setSelected(null)}>Close details</AdminButton>
        </div>
      </form>}
    </SpecDialog>
    <SpecTable headers={tab===tabs[0] ? ["Ticket","Reporter","Environment","Summary","Submitted","Status","Actions"] : ["Feedback","Role","Section","Rating","Comment","Submitted","Actions"]}
      rows={visible.map(item=>tab===tabs[0] ?
        [item.id,"BUG-"+String(item.number).padStart(3,"0"),item.reporter+" · "+item.role,item.environment,item.summary,timestamp(item.time),item.status,
          <SuperadminActions label={"Actions for "+item.summary} actions={["View details",...["Open","In Progress","Resolved"].filter(value=>value!==item.status).map(value=>"Set to "+value)]} onSelect={action=>{
            if(action==="View details")setSelected(item.id);
            else {update(item.id,{status:action.slice(7)});log("Updated issue status",item.summary);}
          }}/>] :
        [item.id,item.summary,item.role,item.section || "—",item.rating ? item.rating+" / 5" : "—",item.description,timestamp(item.time),
          <SuperadminActions label={"Actions for "+item.summary} actions={["View details"]} onSelect={()=>setSelected(item.id)}/>])}
      empty="No submissions in this view."/>
  </AdminCard>;
}
