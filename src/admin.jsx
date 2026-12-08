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
    "Advisory Class": "nav-classes",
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
function useNotificationFeed(
  entries,
  scope,
  sharedHistory,
  persist = false,
  onError
) {
  const localHistory = React.useState({});
  const [history, setHistory] = sharedHistory || localHistory;
  const errorHandler = React.useRef(onError);

  React.useEffect(() => {
    errorHandler.current = onError;
  }, [onError]);

  const accountEmail = scope
    .replace(/^(Admin|Superadmin):/, "")
    .toLowerCase();

  function reportError(error) {
    const message = error.message || "Could not save notification status.";
    console.error("Notification status:", message);
    errorHandler.current?.(message);
  }

  function mergeHistory(readIds, dismissedIds) {
    setHistory(previous => ({
      ...previous,
      [scope]: {
        ...previous[scope],
        read: [...new Set([
          ...(previous[scope]?.read || []),
          ...readIds,
          ...dismissedIds,
        ])],
        dismissed: [...new Set([
          ...(previous[scope]?.dismissed || []),
          ...dismissedIds,
        ])],
      },
    }));
  }

  React.useEffect(() => {
    if (!persist || !accountEmail) return;

    let active = true;
    const controller = new AbortController();

    async function loadHistory() {
      try {
        const response = await fetch(
          "/api/notifications/state?account_email=" +
            encodeURIComponent(accountEmail),
          {
            cache: "no-store",
            signal: controller.signal,
          }
        );

        const data = await response.json();

        if (!response.ok ||
            data.account?.toLowerCase() !== accountEmail ||
            !Array.isArray(data.read) ||
            !Array.isArray(data.dismissed)) {
          throw new Error(
            data.error || "Could not load notification status."
          );
        }

        if (active) mergeHistory(data.read, data.dismissed);
      } catch (error) {
        if (active && error.name !== "AbortError") {
          reportError(error);
        }
      }
    }

    loadHistory();

    return () => {
      active = false;
      controller.abort();
    };
  }, [scope, persist, accountEmail]);

  const {read = [], dismissed = []} = history[scope] || {};

  const items = entries
    .filter(entry =>
      (entry.requiresCompletion && !entry.completed) ||
      !dismissed.includes(entry.id)
    )
    .map(entry => ({
      ...entry,
      unread: entry.requiresCompletion
        ? !entry.completed
        : !read.includes(entry.id),
    }));
  async function update(field, ids) {
    const uniqueIds = [...new Set(ids)].filter(id =>
      !entries.some(entry =>
        entry.id === id &&
        entry.requiresCompletion &&
        !entry.completed
      )
    );
    if (!uniqueIds.length) return;

    try {
      for (let offset = 0; offset < uniqueIds.length; offset += 500) {
        const batch = uniqueIds.slice(offset, offset + 500);

        if (persist) {
          const response = await fetch("/api/notifications/state", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({
              account_email: accountEmail,
              action: field === "dismissed" ? "dismiss" : "read",
              ids: batch,
            }),
          });

          const data = await response.json();

          if (!response.ok ||
              data.account?.toLowerCase() !== accountEmail) {
            throw new Error(
              data.error || "Could not save notification status."
            );
          }
        }

        mergeHistory(
          field === "read" ? batch : [],
          field === "dismissed" ? batch : []
        );
      }
    } catch (error) {
      reportError(error);
    }
  }

  return {
    items,
    unread: items.filter(item => item.unread).length,
    markRead: id => update("read", [id]),
    markAllRead: () => update("read", items.map(item => item.id)),
    clear: () => update("dismissed", items.map(item => item.id)),
  };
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
function RemoveClassStudent({
  student,
  classId,
  classLabel,
  onCancel,
  onRemoved,
}) {
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  const submitting = React.useRef(false);

  async function submit(event) {
    event.preventDefault();

    if (submitting.current) return;

    if (
      !classId ||
      !student?.studentId ||
      !student?.enrollmentId
    ) {
      setError(
        "Reload the student list before removing this student."
      );
      return;
    }

    submitting.current = true;
    setBusy(true);
    setError("");

    try {
      const response = await fetch(
        "/api/classes/remove-student",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            class_id: classId,
            student_id: student.studentId,
            enrollment_id: student.enrollmentId,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Could not remove the student."
        );
      }

      if (
        data.class_id !== classId ||
        data.student_id !== student.studentId ||
        data.enrollment_id !== student.enrollmentId
      ) {
        throw new Error(
          "The server returned an invalid removal result. Reload the student list."
        );
      }

      onRemoved(data);
    } catch (error) {
      setError(
        error.message || "Could not connect to the server."
      );
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return (
    <form
      className="spec-form"
      aria-busy={busy}
      onSubmit={submit}
      onKeyDown={event => {
        if (event.key === "Escape" && submitting.current) {
          event.preventDefault();
        }
      }}
    >
      <h2 id="admin-dialog-title">Remove student?</h2>

      <p>
        Remove <strong>{student.name}</strong> from{" "}
        <strong>{classLabel}</strong>?
      </p>

      <p>
        Their account, submitted answers, and grades will
        be preserved. They can rejoin using a valid class code.
      </p>

      {error && (
        <p className="assessment-error" role="alert">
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
          tone="danger"
          disabled={busy}
        >
          {busy ? "Removing..." : "Remove student"}
        </AdminButton>
      </div>
    </form>
  );
}
function AssessmentSubmissionReview({attemptId, onClose}) {
  const [review, setReview] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const [refresh, setRefresh] = React.useState(0);

  React.useEffect(() => {
    let active = true;
    const controller = new AbortController();

    async function loadSubmission() {
      setLoading(true);
      setError("");
      setReview(null);

      try {
        const response = await fetch(
          "/api/assessments/submission?attempt_id=" +
            encodeURIComponent(attemptId),
          {
            cache: "no-store",
            signal: controller.signal,
          }
        );

        const data = await response.json();

        if (!response.ok ||
            !data.submission ||
            !Array.isArray(data.questions)) {
          throw new Error(
            data.error || "Could not load the submitted answers."
          );
        }

        if (active) setReview(data);
      } catch (error) {
        if (active && error.name !== "AbortError") {
          setError(
            error.message || "Could not load the submitted answers."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadSubmission();

    return () => {
      active = false;
      controller.abort();
    };
  }, [attemptId, refresh]);

  function formatAnswer(value, question) {
    if (value === null ||
        value === undefined ||
        value === "" ||
        (Array.isArray(value) && value.length === 0)) {
      return "No answer";
    }

    const values = Array.isArray(value) ? value : [value];

    return values.map(answer => {
      const text = String(answer);

      if (question.question_type !== "text" &&
          /^[A-Z]$/.test(text) &&
          Array.isArray(question.choices)) {
        const choice = question.choices[text.charCodeAt(0) - 65];

        if (choice !== undefined) {
          return text + ". " + String(choice);
        }
      }

      return text;
    }).join("; ");
  }

  const submission = review?.submission;

  return <section className="spec-form">
    <h2 id="admin-dialog-title">Submitted answers</h2>

    {loading && <p role="status">Loading submission...</p>}
    {error && <p className="assessment-error" role="alert">{error}</p>}

    {submission && <>
      <PortalDetails compact rows={[
        ["Student", [
          submission.first_name,
          submission.last_name,
        ].filter(Boolean).join(" ") || submission.student_email],
        ["Assessment", submission.assessment_title],
        ["Class", submission.subject + " · " + submission.section],
        ["Score", submission.score + " / " + submission.total_points],
        ["Correct answers", submission.correct_count],
        ["Submitted", submission.submitted_at
          ? timestamp(Date.parse(
              submission.submitted_at.replace(" ", "T") + "+08:00"
            )) + " PHT"
          : "Unavailable"],
      ]}/>

      <p>Questions are shown in the assessment's original order.</p>

      {review.questions.length ? review.questions.map(
        (question, index) => (
          <article className="admin-inset" key={question.id}>
            <h3>Question {index + 1}</h3>

            <p style={{whiteSpace: "pre-wrap"}}>
              {question.question_text}
            </p>

            <p style={{whiteSpace: "pre-wrap"}}>
              <strong>Student's answer: </strong>
              {formatAnswer(question.response, question)}
            </p>

            <p style={{whiteSpace: "pre-wrap"}}>
              <strong>Correct answer: </strong>
              {formatAnswer(question.correct_answer, question)}
            </p>

            <p>
              <strong>
                {question.is_correct ? "Correct" : "Incorrect"}
              </strong>
              {" · "}
              {question.earned_points} / {question.points} points
            </p>
          </article>
        )
      ) : <p>No questions were found.</p>}
    </>}

    <div className="admin-buttons">
      <AdminButton tone="plain" onClick={onClose}>
        Close
      </AdminButton>

      {error && (
        <AdminButton
          tone="primary"
          disabled={loading}
          onClick={() => setRefresh(value => value + 1)}
        >
          Retry
        </AdminButton>
      )}
    </div>
  </section>;
}
function ReopenAssessment({
  assessment,
  demo,
  onCancel,
  onReopened,
}) {
  const [end, setEnd] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  const submitting = React.useRef(false);

  function databaseTime(time) {
    return new Date(time + 8 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 19)
      .replace("T", " ");
  }

  async function submit(event) {
    event.preventDefault();

    if (submitting.current) return;

    const endMs = scheduleTime(end);

    if (
      !Number.isFinite(endMs) ||
      endMs <= Date.now() ||
      endMs <= scheduleTime(assessment.start)
    ) {
      setError(
        "Choose a new end time after now and the scheduled start."
      );
      return;
    }

    submitting.current = true;
    setBusy(true);
    setError("");

    try {
      if (demo) {
        onReopened(end);
        return;
      }

      const response = await fetch("/api/assessments/reopen", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assessment_id: assessment.id,
          end_ms: endMs,
          expected_end_at: databaseTime(
            scheduleTime(assessment.end)
          ),
          expected_closed_at: assessment.closedAt
            ? databaseTime(Number(assessment.closedAt))
            : null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Could not reopen the assessment."
        );
      }

      if (
        data.assessment_id !== assessment.id ||
        data.closed_at !== null ||
        typeof data.end_at !== "string" ||
        !Number.isFinite(
          Date.parse(data.end_at.replace(" ", "T") + "+08:00")
        )
      ) {
        throw new Error(
          "The Hub returned an invalid reopening result."
        );
      }

      onReopened(data.end_at.replace(" ", "T"));
    } catch (error) {
      setError(
        error.message || "Could not connect to the Hub."
      );
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return (
    <form
      className="spec-form"
      aria-busy={busy}
      onSubmit={submit}
    >
      <h2 id="admin-dialog-title">Reopen assessment?</h2>

      <p><strong>{assessment.title}</strong></p>

      <p>
        Students without a submitted attempt can start during
        the reopened period. Submitted answers and grades
        remain unchanged.
      </p>

      <p>
        Generate a new Session PIN afterward. Previous PINs
        and unused make-up tokens will be invalidated.
      </p>

      <AdminField
        label="New assessment end date and time (PHT)"
        type="datetime-local"
        value={end}
        min={manilaDateTime()}
        disabled={busy}
        required
        onChange={event => {
          setEnd(event.target.value);
          setError("");
        }}
      />

      {error && (
        <p className="assessment-error" role="alert">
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
          {busy ? "Reopening..." : "Reopen assessment"}
        </AdminButton>
      </div>
    </form>
  );
}
function ForceCloseAssessment({ assessment, demo, onCancel, onClosed }) {
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");

  async function closeAssessment() {
    if (busy) return;

    setBusy(true);
    setError("");

    try {
      if (demo) {
        onClosed(Date.now(), null);
        return;
      }

      const response = await fetch("/api/assessments/close", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
body: JSON.stringify({
  assessment_id: assessment.id,
  include_makeup: Boolean(assessment.closedAt),
  expected_closed_at: assessment.closedAt
    ? new Date(
        Number(assessment.closedAt) + 8 * 60 * 60 * 1000
      ).toISOString().slice(0, 19).replace("T", " ")
    : null,
}),
      });

      const data = await response.json();

      if (!response.ok || !data.closed_at) {
        throw new Error(data.error || "Could not close the assessment.");
      }

      const closedAt = Date.parse(
        data.closed_at.replace(" ", "T") + "+08:00"
      );

      if (!Number.isFinite(closedAt)) {
        throw new Error("The hub returned an invalid closure time.");
      }

      onClosed(closedAt, data.submitted_count);
    } catch (error) {
      setError(error.message || "Could not connect to the hub.");
    } finally {
      setBusy(false);
    }
  }

  return <section className="spec-form">
    <h2 id="admin-dialog-title">Close assessment for everyone?</h2>

    <p><strong>{assessment.title}</strong></p>

    <p>
      Students will no longer be able to start or continue this assessment.
      In-progress attempts will be submitted and graded using answers already
      saved on the hub.
    </p>

    <p>
      Answers still on a disconnected device can be sent for teacher review
      through answer recovery.
    </p>

    {error && <p role="alert">{error}</p>}

    <div className="admin-buttons">
      <AdminButton tone="plain" disabled={busy} onClick={onCancel}>
        Cancel
      </AdminButton>
      <AdminButton tone="danger" disabled={busy} onClick={closeAssessment}>
        {busy ? "Closing..." : "Close for everyone"}
      </AdminButton>
    </div>
  </section>;
}
function VisibilityEvents({ assessmentId, onClose }) {
  const [events, setEvents] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    let active = true;
    let loadingRequest = false;

    async function loadEvents() {
      if (loadingRequest) return;
      loadingRequest = true;

      try {
       const response = await fetch(
  "/api/assessments/visibility-list?assessment_id=" + encodeURIComponent(assessmentId), {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok || !Array.isArray(data.events)) {
          throw new Error(data.error || "Could not load monitoring events.");
        }

        if (active) {
          setEvents(data.events);
          setError("");
        }
      } catch (error) {
        if (active) {
          setError(error.message || "Could not load monitoring events.");
        }
      } finally {
        loadingRequest = false;
        if (active) setLoading(false);
      }
    }

    loadEvents();
    const timer = setInterval(loadEvents, 10000);

    return () => {
      active = false;
      clearInterval(timer);
    };
}, [assessmentId]);

  return <section className="spec-form">
    <h2 id="admin-dialog-title">Assessment visibility events</h2>

    <p>
      These events show when an assessment page was hidden or became visible.
      They do not show the student’s screen or explain why the page was hidden.
    </p>

    {loading && <p>Loading events...</p>}
    {error && <p role="alert">{error}</p>}
    {!loading && !error && events.length === 0 && <p>No events recorded yet.</p>}

    <div style={{ maxHeight: "45vh", overflowY: "auto" }}>
      {events.map(event => <article key={event.id} className="admin-card">
        <strong>{event.assessment_title}</strong>
        <p>{event.subject} · {event.section}</p>
        <p>Student: {event.first_name} {event.last_name}</p>
        <p>Page: {event.event_type === "hidden" ? "Hidden" : "Visible"}</p>
        <p>Device time: {event.occurred_at} PHT</p>
        <p>Received by hub: {event.received_at}</p>
      </article>)}
    </div>

    <div className="admin-buttons">
      <AdminButton tone="plain" onClick={onClose}>Close</AdminButton>
    </div>
  </section>;
}
function RecoveryRequests({ onClose }) {
  const [reviewing, setReviewing] = React.useState(false);
  const [confirmation, setConfirmation] = React.useState(null);
  const [requests, setRequests] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    let active = true;

    async function loadRequests() {
      try {
        const response = await fetch("/api/assessments/recovery-requests", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok || !Array.isArray(data.requests)) {
          throw new Error(data.error || "Could not load recovery requests.");
        }

        if (active) setRequests(data.requests);
      } catch (error) {
        if (active) setError(error.message || "Could not connect to the hub.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadRequests();
    return () => { active = false; };
  }, []);

  const displayAnswer = answer => {
    if (answer === null || answer === undefined) return "No saved answer";
    return Array.isArray(answer) ? answer.join(", ") : String(answer);
  };
  async function rejectRequest(requestId) {
  if (reviewing) return;



  setReviewing(true);
  setError("");

  try {
    const response = await fetch("/api/assessments/reject-recovery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        request_id: requestId,
        note: "",
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Could not reject the request.");
    }

    setRequests(items => items.filter(item => item.id !== requestId));
  } catch (error) {
    setError(error.message || "Could not connect to the hub.");
  } finally {
    setReviewing(false);
  }
}
async function acceptRequest(requestId) {
  if (reviewing) return;



  setReviewing(true);
  setError("");

  try {
    const response = await fetch("/api/assessments/accept-recovery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        request_id: requestId,
        note: "",
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Could not accept the request.");
    }

    setRequests(items => items.filter(item => item.id !== requestId));
  } catch (error) {
    setError(error.message || "Could not connect to the hub.");
  } finally {
    setReviewing(false);
  }
}
  return <section className="spec-form">
    <h2 id="admin-dialog-title">Answer recovery requests</h2>

    {loading && <p>Loading requests...</p>}
    {error && <p role="alert">{error}</p>}
    {!loading && !error && requests.length === 0 && <p>No pending requests.</p>}

    {requests.map(request => {
      const studentName = [
        request.first_name,
        request.middle_name,
        request.last_name,
        request.name_suffix,
      ].filter(Boolean).join(" ");

      return <div className="admin-inset" key={request.id}>
        <h3>{request.assessment_title}</h3>
        <p>{request.subject} · {request.section}</p>
        <p>Student: {studentName || "Student"}</p>
        <p>Requested: {request.requested_at} PHT</p>

        {request.answers.map(answer => <div key={answer.question_id}>
          <strong>{answer.question_text}</strong>
          <p>Saved on hub: {displayAnswer(answer.saved_response)}</p>
          <p>Recovered from device: {displayAnswer(answer.recovered_response)}</p>
        </div>)}
        <AdminButton
  tone="primary"
  disabled={reviewing}
  onClick={() => setConfirmation({ action: "accept", requestId: request.id })}
>
  Accept and regrade
</AdminButton>
        <AdminButton
  tone="plain"
  disabled={reviewing}
  onClick={() => setConfirmation({ action: "reject", requestId: request.id })}
>
  Reject request
</AdminButton>
{confirmation?.requestId === request.id && <div className="admin-inset">
  <h3>
    {confirmation.action === "accept"
      ? "Accept recovered answers?"
      : "Reject recovery request?"}
  </h3>

  <p>
    {confirmation.action === "accept"
      ? "The recovered answers will be applied and the score recalculated. An in-progress attempt will also be submitted."
      : "The recovered answers will not be applied. The answers already on the hub will stay unchanged."}
  </p>

  <div className="admin-buttons">
    <AdminButton
      tone="plain"
      disabled={reviewing}
      onClick={() => setConfirmation(null)}
    >
      Cancel
    </AdminButton>

    <AdminButton
      tone="primary"
      disabled={reviewing}
      onClick={() => {
        if (confirmation.action === "accept") {
          acceptRequest(request.id);
        } else {
          rejectRequest(request.id);
        }
      }}
    >
      {reviewing
        ? "Processing..."
        : confirmation.action === "accept"
          ? "Confirm accept"
          : "Confirm reject"}
    </AdminButton>
  </div>
</div>}
      </div>;
    })}

    <p>Review the saved and recovered answers before making a decision.</p>

    <div className="admin-buttons">
      <AdminButton tone="plain" onClick={onClose}>Close</AdminButton>
    </div>
  </section>;
}

function AdminAdvisoryClass({ demo, initialSectionId = "" }) {
  const [sections, setSections] = React.useState([]);
  const [sectionId, setSectionId] = React.useState(initialSectionId);
  const [roster, setRoster] = React.useState({
    section: null,
    students: [],
  });
  const [loading, setLoading] = React.useState(!demo);
  const [ready, setReady] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  const [status, setStatus] = React.useState("");
  const [reload, setReload] = React.useState(0);
  const [confirmation, setConfirmation] = React.useState(null);
  const submitting = React.useRef(false);

  React.useEffect(() => {
    if (demo) return;

    const controller = new AbortController();
    let active = true;

    async function load() {
      setLoading(true);
      setReady(false);
      setError("");
      setRoster({ section: null, students: [] });

      try {
        const response = await fetch(
          "/api/advisory/classes" +
            (sectionId
              ? "?section_id=" + encodeURIComponent(sectionId)
              : ""),
          { cache: "no-store", signal: controller.signal }
        );
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Could not load advisory classes.");
        }

        if (
          !Array.isArray(result.sections) ||
          !Array.isArray(result.students)
        ) {
          throw new Error("The server returned an invalid advisory roster.");
        }

        if (!active) return;

        setSections(result.sections);

        if (!sectionId && result.sections.length) {
          setSectionId(result.sections[0].id);
          return;
        }

        const section = result.sections.find(
          item => item.id === sectionId
        ) || null;

        setRoster({ section, students: result.students });
        setReady(true);
      } catch (error) {
        if (active) {
          setError(error.message || "Could not connect to the server.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
      controller.abort();
    };
  }, [demo, sectionId, reload]);

  const pending = roster.students.filter(
    student => student.verification_status === "Pending"
  );

  function review(students) {
    if (!ready || !roster.section || !students.length) return;

    setError("");
    setStatus("");
    setConfirmation({
      section_id: roster.section.id,
      expected_assignment_version: roster.section.assignment_version,
      sectionName: roster.section.name,
      label: students.length === 1
        ? students[0].name || students[0].email
        : `${students.length} students`,
      students: students.map(student => ({
        id: student.id,
        membership_version: student.membership_version,
      })),
    });
  }

  async function approve() {
    if (!confirmation || submitting.current) return;

    const reviewed = confirmation;
    submitting.current = true;
    setBusy(true);
    setError("");
    setStatus("");

    try {
      const response = await fetch("/api/advisory/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section_id: reviewed.section_id,
          expected_assignment_version:
            reviewed.expected_assignment_version,
          students: reviewed.students,
        }),
      });
      const result = await response.json();

      if (!response.ok) {
        if (response.status === 409) {
          setConfirmation(null);
          setReady(false);
        }
        throw new Error(result.error || "Could not approve students.");
      }

      if (
        result.section_id !== reviewed.section_id ||
        !Array.isArray(result.approved_student_ids)
      ) {
        throw new Error("Reload the roster to check the approval result.");
      }

      setStatus(
        result.message +
        (result.already_verified_count
          ? ` ${result.already_verified_count} already verified.`
          : "")
      );
      setConfirmation(null);
      setReady(false);
      setReload(value => value + 1);
    } catch (error) {
      setError(error.message || "Could not connect to the server.");
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  if (demo) {
    return (
      <AdminCard>
        <h2>Advisory Class</h2>
        <p>Sign in as an assigned Class Adviser to review students.</p>
      </AdminCard>
    );
  }

  return (
    <AdminCard>
      <h2>Advisory Class</h2>
      <p>
        Cross-check these signups against your official class record.
        Approve only students who belong to your advisory section.
      </p>

      {status && <p role="status">{status}</p>}
      {error && <p className="assessment-error" role="alert">{error}</p>}
      {loading && <p role="status">Loading advisory roster...</p>}

      <AdminField label="Advisory section">
        <select
          value={sectionId}
          disabled={loading || busy || !!confirmation}
          onChange={event => {
            setReady(false);
            setStatus("");
            setSectionId(event.target.value);
          }}
        >
          <option value="">Choose advisory section</option>
          {sections.map(section => (
            <option key={section.id} value={section.id}>
              {section.grade} · {section.strand} · {section.name}
            </option>
          ))}
        </select>
      </AdminField>

      <div className="admin-buttons">
        <AdminButton
          tone="plain"
          disabled={loading || busy || !!confirmation}
          onClick={() => {
            setReady(false);
            setSectionId("");
            setReload(value => value + 1);
          }}
        >
          Reload advisory classes
        </AdminButton>
        <AdminButton
          tone="primary"
          disabled={
            loading || busy || !ready ||
            !!confirmation || !pending.length
          }
          onClick={() => review(pending)}
        >
          Approve All
        </AdminButton>
      </div>

      {confirmation && (
        <section className="spec-form" aria-labelledby="advisory-confirm-title">
          <h3 id="advisory-confirm-title">Confirm section verification</h3>
          <p>
            Approve <strong>{confirmation.label}</strong> for{" "}
            <strong>{confirmation.sectionName}</strong>?
          </p>
          <p>
            Confirm that you checked the official class record.
            Approve All applies only to the pending students in this
            reviewed roster.
          </p>
          <div className="admin-buttons">
            <AdminButton
              tone="plain"
              disabled={busy}
              onClick={() => setConfirmation(null)}
            >
              Cancel
            </AdminButton>
            <AdminButton
              tone="primary"
              disabled={busy}
              onClick={approve}
            >
              {busy ? "Approving..." : "Confirm approval"}
            </AdminButton>
          </div>
        </section>
      )}

      {!loading && ready && (
        <>
          {!sections.length ? (
            <p>You have no active advisory section assigned.</p>
          ) : roster.section ? (
            <>
              <p role="status">
                {roster.students.length} students · {pending.length} pending
              </p>
              <SpecTable
                headers={["Name", "Email", "Strand", "Status"]}
                rows={roster.students.map(student => [
                  student.id,
                  student.name || student.email,
                  student.email,
                  student.strand,
                  <div>
                    <span className="admin-pill">
                      {student.verification_status === "Verified"
                        ? "Verified Section Student"
                        : "Pending verification"}
                    </span>
                    {student.verification_status === "Pending" && (
                      <AdminButton
                        tone="primary"
                        disabled={busy || !!confirmation}
                        onClick={() => review([student])}
                      >
                        Approve
                      </AdminButton>
                    )}
                  </div>,
                ])}
                empty="No student signups for this section yet."
              />
            </>
          ) : null}
        </>
      )}
    </AdminCard>
  );
}

function AdminClassManager({
  catalog,
  demo,
  ownsClass,
  onCreate,
  onOpen,
  onUpdated,
}) {
  const [view, setView] = React.useState("Active");
  const [target, setTarget] = React.useState(null);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  const [status, setStatus] = React.useState("");
  const submitting = React.useRef(false);
  const confirmationHeading = React.useRef(null);

  React.useEffect(() => {
    if (target) confirmationHeading.current?.focus();
  }, [target]);

  const owned = catalog
    .map((entry, index) => ({ entry, index }))
    .filter(({ entry, index }) =>
      !entry[5]?.purged &&
      ownsClass(index) &&
      (demo || Boolean(entry[5]?.id))
    );

  const active = owned.filter(
    ({ entry }) => !entry[5]?.archivedAt
  );
  const deleted = owned.filter(
    ({ entry }) => Boolean(entry[5]?.archivedAt)
  );
  const visible = view === "Deleted" ? deleted : active;

  function askForChange(entry) {
    if (demo || !entry[5]?.id || submitting.current) return;

    const archived = Boolean(entry[5].archivedAt);

    setError("");
    setStatus("");
    setTarget({
      classId: entry[5].id,
      action: archived ? "restore" : "archive",
      expectedArchived: archived,
      label: classTitle(entry),
    });
  }

  async function confirmChange() {
    if (!target || submitting.current) return;

    const selected = target;

    submitting.current = true;
    setBusy(true);
    setError("");
    setStatus("");

    try {
      const response = await fetch("/api/classes/archive", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          class_id: selected.classId,
          action: selected.action,
          expected_archived: selected.expectedArchived,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 409) setTarget(null);
        throw new Error(result.error || "Could not update the class.");
      }

      const validTimestamp = selected.action === "archive"
        ? typeof result.archived_at_ms === "number" &&
          Number.isFinite(result.archived_at_ms) &&
          result.archived_at_ms > 0
        : result.archived_at_ms === null;

      if (
        result.class_id !== selected.classId ||
        result.action !== selected.action ||
        !validTimestamp
      ) {
        throw new Error(
          "Reload the class list to check the saved class status."
        );
      }

      onUpdated(result);
      setTarget(null);
      setStatus(selected.label + ": " + result.message);
    } catch (error) {
      setError(error.message || "Could not connect to the server.");
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return (
    <>
      <div className="admin-buttons">
        <AdminButton
          tone="primary"
          disabled={busy || !!target}
          onClick={onCreate}
        >
          Create class
        </AdminButton>

        <AdminButton
          tone={view === "Active" ? "primary" : "plain"}
          aria-pressed={view === "Active"}
          disabled={busy || !!target}
          onClick={() => setView("Active")}
        >
          Active ({active.length})
        </AdminButton>

        <AdminButton
          tone={view === "Deleted" ? "primary" : "plain"}
          aria-pressed={view === "Deleted"}
          disabled={busy || !!target}
          onClick={() => setView("Deleted")}
        >
          Deleted ({deleted.length})
        </AdminButton>

        <AdminButton
          tone="plain"
          disabled={busy}
          onClick={() => window.location.reload()}
        >
          Reload classes
        </AdminButton>
      </div>

      {demo && (
        <p>Sign in as a teacher to delete or restore saved classes.</p>
      )}

      {status && <p role="status">{status}</p>}
      {error && (
        <p className="assessment-error" role="alert">{error}</p>
      )}

      {target && (
        <AdminCard>
          <h2
            id="class-state-confirm-title"
            ref={confirmationHeading}
            tabIndex={-1}
          >
            {target.action === "archive"
              ? "Delete class?"
              : "Restore class?"}
          </h2>

          <p><strong>{target.label}</strong></p>

          <p>
            {target.action === "archive"
              ? "This class will move to Deleted. Student enrollments, modules, assessments, answers, and grades will be preserved."
              : "This class will return to Active with its existing records."}
          </p>

          <div className="admin-buttons">
            <AdminButton
              tone="plain"
              disabled={busy}
              onClick={() => setTarget(null)}
            >
              Cancel
            </AdminButton>
            <AdminButton
              tone={target.action === "archive" ? "danger" : "primary"}
              disabled={busy}
              onClick={confirmChange}
            >
              {busy
                ? "Saving..."
                : target.action === "archive"
                  ? "Delete class"
                  : "Restore class"}
            </AdminButton>
          </div>
        </AdminCard>
      )}

      <div className="admin-grid admin-classes">
        {visible.map(({ entry, index }) => (
          <AdminCard
            key={entry[5]?.id || entry[3]}
            className="admin-class"
          >
            <span className="admin-avatar">{entry[0]}</span>
            <div>
              <small>
                {entry[5].grade} · {normalizeStrand(entry[5].strand)}
                {" · "}{entry[2]}
              </small>

              <h2>{entry[1]}</h2>

              {entry[5].description && <p>{entry[5].description}</p>}

              {classSchedule(entry[5]).map(({ day, start, end }) => (
                <p key={day + start}>
                  {day} · {start}–{end} PHT
                </p>
              ))}

              <p>{entry[4]} enrolled students</p>
              <p>Class code {entry[3]}</p>

              <div className="admin-buttons">
                {view === "Active" && (
                  <AdminButton
                    tone="plain"
                    disabled={busy || !!target}
                    onClick={() => onOpen(index)}
                  >
                    Open class
                  </AdminButton>
                )}

                <AdminButton
                  tone={view === "Deleted" ? "primary" : "danger"}
                  disabled={demo || busy || !!target}
                  onClick={() => askForChange(entry)}
                >
                  {view === "Deleted" ? "Restore" : "Delete"}
                </AdminButton>
              </div>
            </div>
          </AdminCard>
        ))}
      </div>

      {!visible.length && (
        <AdminCard>
          {view === "Deleted"
            ? "No deleted classes."
            : "No active classes."}
        </AdminCard>
      )}
    </>
  );
}

function AdminPortal({demo,hub,sync,onSyncPending,onRequestLogout,catalog,setCatalog,assessments,setAssessments,materials,setMaterials,results,accounts,memberships,accessCodes,clock,inProgress,issue,log,issueCode,account,email,verifyActor,updateAccount,
  sendExemptionToken,exemptionRequests,setExemptionRequests,reports,attemptLocks,unlockAssessment,notificationHistory,tabActivity,reviewTabEvent}) {
      const [advisoryAnnouncements, setAdvisoryAnnouncements] =
    React.useState([]);
  const [advisoryAnnouncementError, setAdvisoryAnnouncementError] =
    React.useState("");
  const [advisoryRequestedSection, setAdvisoryRequestedSection] =
    React.useState("");

  React.useEffect(() => {
    setAdvisoryAnnouncements([]);
    setAdvisoryAnnouncementError("");

    if (demo || !email) return;

    let active = true;
    let checking = false;
    const controller = new AbortController();

    async function refreshAdvisoryAnnouncements() {
      if (checking) return;
      checking = true;

      try {
        const response = await fetch("/api/advisory/classes", {
          cache: "no-store",
          signal: controller.signal,
        });
        const result = await response.json();

        if (!response.ok || !Array.isArray(result.sections)) {
          throw new Error(
            result.error || "Could not load advisory announcements."
          );
        }

        if (active) {
          setAdvisoryAnnouncements(result.sections);
          setAdvisoryAnnouncementError("");
        }
      } catch (error) {
        if (active && error.name !== "AbortError") {
          setAdvisoryAnnouncements([]);
          setAdvisoryAnnouncementError(
            "Could not refresh Advisory Class announcements."
          );
        }
      } finally {
        checking = false;
      }
    }

    function refreshWhenVisible() {
      if (!document.hidden) refreshAdvisoryAnnouncements();
    }

    refreshAdvisoryAnnouncements();

    const timer = setInterval(refreshAdvisoryAnnouncements, 10000);
    window.addEventListener("focus", refreshWhenVisible);

    return () => {
      active = false;
      controller.abort();
      clearInterval(timer);
      window.removeEventListener("focus", refreshWhenVisible);
    };
  }, [demo, email]);
  const [page,setPage] = React.useState("Home");
  const [subject,setSubject] = React.useState(0);
  const [query,setQuery] = React.useState("");
    const [savedRosters, setSavedRosters] = React.useState({});
  const [rosterError, setRosterError] = React.useState("");
  const [monitorData, setMonitorData] = React.useState(null);
const [monitorError, setMonitorError] = React.useState("");
const [lockNotifications, setLockNotifications] = React.useState([]);
const [lockNotificationError, setLockNotificationError] = React.useState("");

React.useEffect(() => {
  if (demo || !email) return;

  let active = true;
  let loading = false;

  setLockNotifications([]);
  setLockNotificationError("");

  async function loadLockNotifications() {
    if (loading) return;
    loading = true;

    try {
      const response = await fetch(
        "/api/assessments/lock-notifications",
        { cache: "no-store" }
      );

      const data = await response.json();

      if (!response.ok || !Array.isArray(data.notifications)) {
        throw new Error(data.error || "Could not load lock notifications.");
      }

      if (active) {
        setLockNotifications(data.notifications);
        setLockNotificationError("");
      }
    } catch (error) {
      if (active) {
        setLockNotificationError(
          error.message || "Could not load lock notifications."
        );
      }
    } finally {
      loading = false;
    }
  }

  loadLockNotifications();
  const timer = setInterval(loadLockNotifications, 10000);

  return () => {
    active = false;
    clearInterval(timer);
  };
}, [demo, email]);
const [unlockingAttempt, setUnlockingAttempt] = React.useState(null);
const [monitorRefresh, setMonitorRefresh] = React.useState(0);
const [monitorClassOverride, setMonitorClassOverride] = React.useState(null);
const [releasingScores, setReleasingScores] = React.useState(false);
const [releaseError, setReleaseError] = React.useState("");
const [savedRecords, setSavedRecords] = React.useState([]);
const [recordsLoading, setRecordsLoading] = React.useState(true);
const [recordsError, setRecordsError] = React.useState("");

React.useEffect(() => {
  if (demo || page !== "Records") return;

  let active = true;
  let loading = false;

  setSavedRecords([]);
  setRecordsLoading(true);
  setRecordsError("");

  async function loadRecords() {
    if (loading) return;
    loading = true;

    try {
      const response = await fetch("/api/assessments/records", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !Array.isArray(data.records)) {
        throw new Error(data.error || "Could not load assessment records.");
      }

      if (active) {
        setSavedRecords(data.records);
        setRecordsError("");
      }
    } catch (error) {
      if (active) {
        setRecordsError(error.message || "Could not load assessment records.");
      }
    } finally {
      loading = false;
      if (active) setRecordsLoading(false);
    }
  }

  loadRecords();
  const timer = setInterval(loadRecords, 10000);

  return () => {
    active = false;
    clearInterval(timer);
  };
}, [demo, page, email]);

  const selectedClassId = catalog[subject]?.[5]?.id;

  React.useEffect(() => {
    if (demo || !selectedClassId || page !== "Students") return;

    let active = true;
    setRosterError("");

    async function loadRoster() {
      try {
        const response = await fetch(
          "/api/classes/students?class_id=" + encodeURIComponent(selectedClassId),
          { cache: "no-store" }
        );

        const data = await response.json();

        if (!response.ok || !Array.isArray(data.students)) {
          throw new Error(data.error || "Could not load students.");
        }

        if (!active) return;

        const students = data.students.map(student => {
          const name = [
            student.first_name,
            student.middle_name,
            student.last_name,
            student.name_suffix,
          ].filter(Boolean).join(" ") || student.email;

          return {
            name,
            initials: name.split(/\s+/).slice(0, 2)
              .map(part => part[0]).join("").toUpperCase(),
            number: student.email,
            email: student.email,
            studentId: student.id,
            enrollmentId: student.enrollment_id,
          };
        });

        setSavedRosters(previous => ({
          ...previous,
          [selectedClassId]: students,
        }));
      } catch (error) {
        if (active) {
          setRosterError(error.message || "Could not load students.");
        }
      }
    }

    loadRoster();

    return () => {
      active = false;
    };
  }, [selectedClassId, page, demo]);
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
const recordAssessments = assessments.filter(item => {
  const targets = Array.isArray(item.targets)
    ? item.targets
    : [item.subject];

  return item.state === "Published" &&
    item.id &&
    targets.some(index => recordSubjects.has(index));
});
  const recordedAssessment=recordAssessments.find(item=>item.id===recordFilters.assessment);
  const assessmentName=recordedAssessment?.title || "All assessments";
const demoRecords = recordAssessments
  .filter(item => !recordFilters.assessment || recordedAssessment === item)
  .flatMap(item => Object.entries(results).flatMap(([student, items]) => {
    const result = items[item.id];
    if (!result) return [];

    const entry = catalog[item.subject];
    const sampleName = demoClassStudents.find(
      person => person.number === student
    )?.name;

    return [{
      id: item.id + "-" + student,
      name: accounts[student]?.name || sampleName ||
        (student === "demo" ? demoStudent.name : student),
      entry,
      title: item.title,
      score: result.score + "/" + result.total,
      state: result.expired ? "Timed out" : "Submitted",
    }];
  }));

const records = demo
  ? demoRecords
  : recordsLoading || recordsError
    ? []
    : savedRecords.flatMap(record => {
        const classIndex = catalog.findIndex(
          entry => entry[5]?.id === record.class_id
        );

        if (classIndex < 0 || !recordSubjects.has(classIndex)) return [];

        if (recordFilters.assessment &&
            record.assessment_id !== recordFilters.assessment) {
          return [];
        }

        return [{
          id: record.attempt_id,
          name: [record.first_name, record.last_name]
            .filter(Boolean).join(" ") || record.email,
          entry: catalog[classIndex],
          title: record.assessment_title,
          score: record.score + "/" + record.total_points,
          state: "Submitted",
        }];
      });
  const ownsClass=index=>isClassFaculty(catalog[index]?.[5],email,facultyName,demo);
  const tabAssessments=assessments.filter(item=>item.state==="Published" && ownsClass(item.subject) &&
    ["Active","Archived"].includes(classLifecycle(catalog[item.subject],clock)));
  const liveAssessments=assessments.filter(item=>item.state==="Published" && classLifecycle(catalog[item.subject],clock)==="Active" &&
    clock>=scheduleTime(item.start) && clock<assessmentClosing(item));
const baseMonitorAssessment = page === "Tab Switching"
  ? tabAssessments.find(item => item.id === monitorId) || tabAssessments[0]
  : (page === "Home" ? null :
      assessments.find(item => item.id === monitorId)) || liveAssessments[0];

const overrideClassIndex = catalog.findIndex(
  entry => entry[5]?.id === monitorClassOverride
);

const monitorTargets = baseMonitorAssessment?.targets ??
  [baseMonitorAssessment?.subject];

const monitorAssessment =
  baseMonitorAssessment &&
  page === "Exam Monitor" &&
  overrideClassIndex >= 0 &&
  monitorTargets.includes(overrideClassIndex)
    ? { ...baseMonitorAssessment, subject: overrideClassIndex }
    : baseMonitorAssessment;
    const monitorClassId = monitorAssessment
  ? catalog[monitorAssessment.subject]?.[5]?.id
  : null;

React.useEffect(() => {
  if (demo || page !== "Exam Monitor" ||
      !monitorAssessment?.id || !monitorClassId) {
    return;
  }

  let active = true;
  let loading = false;

  const assessmentId = monitorAssessment.id;
  const classId = monitorClassId;

  setMonitorData(null);
  setMonitorError("");

  async function loadMonitor() {
    if (loading) return;
    loading = true;

    try {
      const params = new URLSearchParams({
        assessment_id: assessmentId,
        class_id: classId,
      });

      const response = await fetch(
        "/api/assessments/monitor?" + params.toString(),
        { cache: "no-store" }
      );

      const data = await response.json();

      if (!response.ok || !Array.isArray(data.students)) {
        throw new Error(data.error || "Could not load assessment progress.");
      }

      if (active) {
        setMonitorData({ assessmentId, classId, students: data.students });
        setMonitorError("");
      }
    } catch (error) {
      if (active) {
        setMonitorError(error.message || "Could not load assessment progress.");
      }
    } finally {
      loading = false;
    }
  }

  loadMonitor();
  const timer = setInterval(loadMonitor, 10000);

  return () => {
    active = false;
    clearInterval(timer);
  };
}, [demo, page, monitorAssessment?.id, monitorClassId, monitorRefresh]);
  const activeCode=Object.values(accessCodes).find(code=>code.kind==="pin" && clock>=code.start && clock<code.end && classLifecycle(catalog[code.subject],clock)==="Active");
  const sessionClass=catalog[liveAssessments[0]?.subject ?? activeCode?.subject];
  const monitorStatus=monitorAssessment && (liveAssessments.includes(monitorAssessment) ? "Active" :
    clock>=assessmentClosing(monitorAssessment) ? "Closed" : "Scheduled");
  const examTitle=monitorAssessment ? monitorAssessment.title+" · "+monitorStatus : "Assessment monitor";
  const trimmedTitle = materialTitle.trim();
  const currentMaterial = materials.find(item =>
  item.subject === preview?.subject &&
  (preview?.id ? item.id === preview.id : item.title === preview?.title)
);
  function rosterFor(index) {
        if (!demo) return savedRosters[catalog[index]?.[5]?.id] || [];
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
const demoMonitorStudents = monitorAssessment
  ? classRosterFor(monitorAssessment.subject).map(student => {
      const result = results[student.number]?.[monitorAssessment.id];
      const lock = attemptLocks[student.number]?.[monitorAssessment.id];
      const locked = (lock && !lock.unlockedAt) ||
        (demo && monitorAssessment.id === demoExamId &&
          student.status === "Locked" && !unlocked.includes(student.number));
      const inSession = inProgress[monitorAssessment.id]?.includes(student.number) ||
        (demo && monitorAssessment.id === demoExamId &&
          unlocked.includes(student.number));

      const state = result ? "Submitted" :
        locked ? "Locked" :
        inSession ? "In progress" :
        lock?.unlockedAt ? "Unlocked" : "Not started";

      return {
        ...student,
        status: state,
        detail: result ? result.score + "/" + result.total :
          locked ? lock?.reason || student.detail : state,
      };
    })
  : [];

const monitorReady = Boolean(
  monitorData &&
  monitorData.assessmentId === monitorAssessment?.id &&
  monitorData.classId === monitorClassId
);

const monitorStudents = demo
  ? demoMonitorStudents
  : monitorReady
    ? monitorData.students.map(student => {
        const name = [student.first_name, student.last_name]
          .filter(Boolean)
          .join(" ") || student.email;

const state = student.attempt_status === "Submitted"
  ? "Submitted"
  : student.attempt_status === "InProgress"
    ? student.visibility_locked_at
      ? "Locked"
      : "In progress"
    : student.attempt_status === null
      ? "Not started"
      : "Unknown";

        return {
          name,
          initials: name.split(/\s+/).slice(0, 2)
            .map(part => part[0]).join("").toUpperCase(),
          number: student.email,
          email: student.email,
attemptId: student.attempt_id,
lockVersion: Number(student.visibility_lock_version ?? 0),
hiddenCount: Number(student.visibility_hidden_count ?? 0),
status: state,
detail: state === "Locked"
  ? "Locked after three hidden-page events"
  : state,
        };
      })
    : [];
  const teacherRequests=exemptionRequests.filter(item=>ownsClass(item.subject));
  const adminUpdates=notificationDetails([
        ...(!demo ? advisoryAnnouncements.flatMap(section => [
      {
        id: "advisory-assignment-" + section.id + "-" +
          section.assignment_version,
        category: "Advisory Class",
        title: "Your Advisory Class: " + section.name,
        detail: section.grade + " · " + section.strand +
          ". You are the designated Class Adviser. " +
          "Start reviewing the class list against your official class record.",
        label: "Open Advisory Class",
        advisorySectionId: section.id,
        when: section.created_at
          ? Date.parse(section.created_at.replace(" ", "T") + "+08:00")
          : 0,
      },
      ...(section.pending_count > 0 ? [{
        id: "advisory-review-" + section.id + "-" +
          section.assignment_version + "-" +
          section.latest_pending_at + "-" + section.pending_count,
        category: "Advisory Class",
        title: "Start reviewing the class list: " + section.name,
        detail: section.pending_count +
          " student(s) are waiting for section verification. " +
          "Cross-check their names and emails before approving.",
        label: "Review pending students",
        advisorySectionId: section.id,
        when: section.latest_pending_at
          ? Date.parse(
              section.latest_pending_at.replace(" ", "T") + "+08:00"
            )
          : 0,
      }] : []),
    ]) : []),
    ...(!demo ? lockNotifications.map(event => {
  const studentName = [event.first_name, event.last_name]
    .filter(Boolean)
    .join(" ") || "Student";

  return {
    id: "server-lock-" + event.id,
    category: "Urgent assessment alert",
    title: "Attempt was locked: " + studentName,
    detail: event.assessment_title + " · " +
      event.subject + " · " + event.section +
      " · Three hidden-page events recorded",
    label: "Monitor students",
    when: Date.parse(event.locked_at.replace(" ", "T") + "+08:00"),
    assessmentId: event.assessment_id,
    classId: event.class_id,
    monitorFilter: "All",
  };
}) : []),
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
  const notifications = useNotificationFeed(
  adminUpdates,
  "Admin:" + email,
  notificationHistory,
  !demo && Boolean(email),
  message => setStatus(message)
);

  React.useEffect(()=>{
    if(dialog && !dialogRef.current.open) dialogRef.current.showModal();
    if(!dialog && dialogRef.current.open) dialogRef.current.close();
  },[dialog]);
  React.useEffect(()=>{
    if(!status) return;
    const timer=setTimeout(()=>setStatus(""),3800);
    return ()=>clearTimeout(timer);
  },[status]);

function go(next, classId = null) {
    if (next === "Advisory Class") {
    setAdvisoryRequestedSection("");
  }
  setMonitorClassOverride(next === "Exam Monitor" ? classId : null);
    if(next==="Upload material") {
      setFiles([]);
      setMaterialTargets([activeClasses.some(item=>item.index===subject) ? subject : null]);
      setMaterialTitle("");
    }
    if(adminClassTabs.includes(next) && !selectedClass && !activeClasses.length)next="Classes";
    setPage(next);
    setQuery("");
    setDialog(null);
    window.scrollTo(0,0);
  }
  function open(name,student=null) { setDialog({name,student}); }
  function complete(name,value) { setDialog({name,value}); }
  const [savedAdminPage, setSavedAdminPage] = React.useState(null);
const restoredAdminPage = React.useRef(null);

React.useEffect(() => {
  if (demo || !email) {
    restoredAdminPage.current = null;
    setSavedAdminPage(null);
    return;
  }

  let active = true;
  const controller = new AbortController();

  async function loadRows(url, key) {
    const response = await fetch(url, {
      cache: "no-store",
      signal: controller.signal,
    });
    const data = await response.json();

    if (!response.ok || !Array.isArray(data[key])) {
      throw new Error(data.error || "Could not restore the admin page.");
    }

    return data[key];
  }

  async function restoreLocation() {
    let saved = null;

    try {
      saved = JSON.parse(
        sessionStorage.getItem("paez-admin-location") || "null"
      );
    } catch {
      saved = null;
    }

    const allowedPages = [
      "Home", "Classes", "Students", "Modules", "Assessments",
    "Records", "Profile", "Notifications", "Advisory Class",
      "Exam Monitor", "Tab Switching",
    ];

    const location = {
      email,
      page: saved?.email === email && allowedPages.includes(saved.page)
        ? saved.page
        : "Home",
      classId: null,
      monitorId: null,
    };

    try {
      const classPage = adminClassTabs.includes(location.page);
      const monitorPage = [
        "Exam Monitor", "Tab Switching",
      ].includes(location.page);

      if (classPage || monitorPage) {
        const classes = await loadRows("/api/classes/list", "classes");
        const matchingClass = classes.find(
          item => item.id === saved?.classId
        );

        if (matchingClass) {
          location.classId = matchingClass.id;
        } else {
          location.page = classPage ? "Classes" : "Home";
        }
      }

      if (["Exam Monitor", "Tab Switching"].includes(location.page)) {
        const items = await loadRows(
          "/api/assessments/list",
          "assessments"
        );

        if (items.some(item => item.id === saved?.monitorId)) {
          location.monitorId = saved.monitorId;
        } else {
          location.page = "Home";
          location.classId = null;
        }
      }

      if (active) setSavedAdminPage(location);
    } catch (error) {
      if (active && error.name !== "AbortError") {
        setStatus("Could not restore the previous admin page.");
        setSavedAdminPage({
          email,
          page: "Home",
          classId: null,
          monitorId: null,
        });
      }
    }
  }

  restoreLocation();

  return () => {
    active = false;
    controller.abort();
  };
}, [demo, email]);

React.useEffect(() => {
  if (demo || !email || savedAdminPage?.email !== email) return;
  if (restoredAdminPage.current?.email === email) return;

  let classIndex = -1;

  if (savedAdminPage.classId) {
    classIndex = catalog.findIndex(
      entry => entry?.[5]?.id === savedAdminPage.classId
    );

    // Wait for the main class loader to populate the catalog.
    if (classIndex === -1) return;
  }

  if (savedAdminPage.monitorId &&
      !assessments.some(item => item.id === savedAdminPage.monitorId)) {
    return;
  }

  restoredAdminPage.current = {
    ...savedAdminPage,
    pending: true,
  };

  if (classIndex !== -1) setSubject(classIndex);

  if (savedAdminPage.monitorId) {
    setMonitorId(savedAdminPage.monitorId);
  }

  setMonitorClassOverride(
    savedAdminPage.page === "Exam Monitor"
      ? savedAdminPage.classId
      : null
  );

  setPage(savedAdminPage.page);
}, [demo, email, savedAdminPage, catalog, assessments]);

React.useEffect(() => {
  if (demo || !email) return;

  const restored = restoredAdminPage.current;
  if (!restored || restored.email !== email) return;

  const allowedPages = [
    "Home", "Classes", "Students", "Modules", "Assessments",
    "Records", "Profile", "Notifications", "Advisory Class",
    "Exam Monitor", "Tab Switching",
  ];

  if (!allowedPages.includes(page)) return;

  const monitorPage = ["Exam Monitor", "Tab Switching"].includes(page);
  const classPage = adminClassTabs.includes(page);

  const classId = monitorPage
    ? monitorClassId || null
    : classPage
      ? catalog[subject]?.[5]?.id || null
      : null;

  const assessmentId = monitorPage
    ? monitorAssessment?.id || null
    : null;

  // Wait for restored state before saving over the previous location.
  if (restored.pending) {
    if (page !== restored.page ||
        classId !== restored.classId ||
        assessmentId !== restored.monitorId) {
      return;
    }

    restored.pending = false;
  }

  if ((classPage || monitorPage) && !classId) return;
  if (monitorPage && !assessmentId) return;

  try {
    sessionStorage.setItem(
      "paez-admin-location",
      JSON.stringify({
        email,
        page,
        classId,
        monitorId: assessmentId,
      })
    );
  } catch (error) {
    console.error("Could not remember the admin page:", error);
  }
}, [
  demo,
  email,
  page,
  subject,
  catalog,
  monitorId,
  monitorClassOverride,
  monitorClassId,
  monitorAssessment,
  savedAdminPage,
]);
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
    let uploadedModuleId = null;
    if (!demo) {
  const classIds = materialTargets.map(index => catalog[index]?.[5]?.id);

  if (!classIds.length || classIds.some(id => !id)) {
    setStatus("Select at least one saved class.");
    return;
  }

  const uploadData = new FormData();
  uploadData.append("title", trimmedTitle);
  uploadData.append("description", fields.get("description").trim());
  uploadData.append("class_ids", JSON.stringify(classIds));

  files.forEach(file => {
    uploadData.append("files[]", file);
  });

  try {
    const response = await fetch("/api/modules/upload", {
      method: "POST",
      body: uploadData,
    });

    const result = await response.json();

    if (!response.ok) {
      setStatus(result.error || "Could not upload the module.");
      return;
    }
    uploadedModuleId = result.module_id;
  } catch (error) {
    setStatus("Could not connect to the server to upload the module.");
    return;
  }
}
  const published = materialTargets.map(subject => ({
  id: uploadedModuleId,
  title: trimmedTitle,
  description: fields.get("description").trim(),
  files,
  file: files[0],
  visible: true,
  subject,
  postedAt: Date.now(),
}));
    const [material]=published;
    setMaterials(items => [...published, ...items]);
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
  async function storeAssessment(draft,publish) {
    const {targets,...fields}=draft;
    if (!demo) {

  const classIds = targets.map(index => catalog[index]?.[5]?.id);

  if (!classIds.length || classIds.some(id => !id)) {
    setStatus("Select at least one saved class.");
    return;
  }

  try {
    const response = await fetch("/api/assessments/save-draft", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...draft,
        class_ids: classIds,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      setStatus(result.error || "Could not save the draft.");
      return;
    }
    if (publish) {
  const publishResponse = await fetch("/api/assessments/publish", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: draft.id }),
  });

  const publishResult = await publishResponse.json();

  if (!publishResponse.ok) {
    setStatus(publishResult.error || "Could not publish the assessment.");
    return;
  }
}
  } catch (error) {
    setStatus("Could not connect to the server.");
    return;
  }
}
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
    const saved = publish
  ? targets.map((subject, index) => ({
      ...assessment,
      subject,
      id: demo && index > 0 ? crypto.randomUUID() : assessment.id,
    }))
  : [assessment];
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
  return item?.scoreRelease === "manual" &&
    ownsClass(item.subject) &&
    !item.releasedAt &&
    (!demo || Object.values(results).some(entries => entries[item.id]));
}
async function releaseScores(item) {
  if (!canRelease(item) || releasingScores) return;

  setReleasingScores(true);
  setReleaseError("");

  try {
    let releasedAt = Date.now();

    if (!demo) {
      const response = await fetch("/api/assessments/release-scores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assessment_id: item.id }),
      });

      const data = await response.json();

      if (!response.ok || !data.released_at) {
        throw new Error(data.error || "Could not release scores.");
      }

      releasedAt = Date.parse(
        data.released_at.replace(" ", "T") + "+08:00"
      );

      if (!Number.isFinite(releasedAt)) {
        throw new Error("The hub returned an invalid release time.");
      }
    }

    setAssessments(items => items.map(current =>
      current.id === item.id ? { ...current, releasedAt } : current
    ));

    log("Released assessment scores", item.title);
    setDialog(null);
    setStatus("Assessment scores released.");
  } catch (error) {
    setReleaseError(error.message || "Could not connect to the hub.");
  } finally {
    setReleasingScores(false);
  }
}
async function unlockMonitoredStudent(student) {
  if (demo) {
    openStudentAction("Unlock Student", student, monitorAssessment);
    return;
  }

  if (unlockingAttempt || !student.attemptId) return;

  setUnlockingAttempt(student.attemptId);

  try {
    const response = await fetch("/api/assessments/unlock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        attempt_id: student.attemptId,
        lock_version: student.lockVersion,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Could not unlock the attempt.");
    }

    setStatus(data.message || "Attempt unlocked.");
    setMonitorRefresh(value => value + 1);
  } catch (error) {
    setStatus(error.message || "Could not connect to the hub.");
    setMonitorRefresh(value => value + 1);
  } finally {
    setUnlockingAttempt(null);
  }
}
  function openStudentAction(name,student,assessment) {
    if(name==="Unlock Student"){
      const classIndex=assessment?.subject ?? subject;
      const lockedAssessments=(assessment ? [assessment] : assessments).filter(item=>{
        if(item.subject!==classIndex || !ownsClass(item.subject) || results[student.number]?.[item.id])return false;
        const lock=attemptLocks[student.number]?.[item.id];
        return Boolean(lock?.draft && !lock.unlockedAt) || (demo && item.id===demoExamId &&
          demoClassStudents.some(entry=>entry.number===student.number && entry.status==="Locked") && !unlocked.includes(student.number));
      });
      setDialog({name,student,assessment,lockedAssessments});
    } else open(name,student);
  }
  const tabs = (items,active,choose) => <div className="admin-tabs">{items.map(item=>
    <AdminButton key={item} tone={item===active?"primary":""} aria-pressed={item===active} onClick={()=>choose(item)}>{item}</AdminButton>)}</div>;
  const back = (label,destination) => <AdminButton tone="admin-back" onClick={()=>go(destination)}>‹ {label}</AdminButton>;
const monitorStats=[
  ["Submitted","present"],
  ["In progress"],
  ["Not started"],
["Locked","absent"]
]
    .map(([state,tone])=>[state,monitorStudents.filter(student=>student.status===state).length,tone]);
  const submittedCount=monitorStats[0][1];
  const enrollment=monitorStudents.length;
  const progress=<progress value={submittedCount} max={enrollment || 1} aria-label="Students who submitted"/>;
  const showExamPreview=(filter,total)=>setDialog({name:"Exam Monitor",filter,total});
const closeExam = <AdminButton
  tone="danger"
disabled={
  !monitorAssessment ||
  (demo
    ? !liveAssessments.includes(monitorAssessment)
    : monitorAssessment.state !== "Published" ||
      classLifecycle(catalog[monitorAssessment.subject]) !== "Active")
}
  onClick={() => open("Close examination")}
>
  Force Close Exam
</AdminButton>;
const reopenExam = monitorAssessment &&
  monitorAssessment.state === "Published" &&
  classLifecycle(catalog[monitorAssessment.subject]) === "Active" &&
  (
    Boolean(monitorAssessment.closedAt) ||
    clock >= scheduleTime(monitorAssessment.end)
  ) ? (
    <AdminButton
      tone="primary"
      onClick={() => open("Reopen assessment")}
    >
      Reopen assessment
    </AdminButton>
  ) : null;
const canViewTabActivity=demo && tabAssessments.includes(monitorAssessment);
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
            <AdminButton onClick={() => open("Recovery requests")}>
  Recovery requests
</AdminButton>
          </div></AdminCard>
          <AdminCard className="admin-live"><AdminLabel>Live assessment status</AdminLabel>{monitorAssessment ? <><h2>{examTitle}</h2>{progress}<p className="admin-mobile-only">{submittedCount} / {enrollment} Students Submitted</p>
            <div className="admin-desktop-only"><AdminStats values={monitorStats} onSelect={showExamPreview}/></div>
            <div className="admin-buttons">
            <AdminButton tone="plain" onClick={()=>{setMonitorId(monitorAssessment.id);go("Exam Monitor");}}>Monitor students</AdminButton>
            {canViewTabActivity && <AdminButton tone="plain" onClick={openTabActivity}>Tab switching</AdminButton>}{closeExam}{reopenExam}
          </div></> : <EmptyState kind="monitor"/>}</AdminCard>
        </div>
      </>;
      break;
          case "Advisory Class":
      content = (
        <AdminAdvisoryClass
          key={advisoryRequestedSection || email}
          demo={demo}
          initialSectionId={advisoryRequestedSection}
        />
      );
      break;
    case "Classes":
      content = (
        <AdminClassManager
          catalog={catalog}
          demo={demo}
          ownsClass={ownsClass}
          onCreate={() => open("Create class")}
          onOpen={index => {
            setSubject(index);
            go("Students");
          }}
          onUpdated={result => {
            setCatalog(items => items.map(entry =>
              entry[5]?.id === result.class_id
                ? [
                    ...entry.slice(0, 5),
                    {
                      ...entry[5],
                      archivedAt: result.archived_at_ms,
                      archivedBy: result.action === "archive"
                        ? email
                        : null,
                    },
                  ]
                : entry
            ));
          }}
        />
      );
      break;
    case "Students":
      content=<AdminCard className="admin-list admin-students">
        <input className="admin-search" aria-label="Search student name" placeholder="Search student name..." value={query} onChange={event=>setQuery(event.target.value)}/>
        <div className="admin-rows">{visibleRoster.map(student=>
          <AdminStudent key={student.number} student={student}>
            <SuperadminActions
              label={"Actions for " + student.name}
              actions={[
                "Issue Exemption Token",
                "Unlock Student",
                "Contact",
                ...(!demo ? ["Remove student"] : []),
              ]}
              onSelect={name => {
                if (name === "Remove student") {
                  const entry = catalog[subject];
                  const classId = entry?.[5]?.id;

                  if (
                    !classId ||
                    !student.studentId ||
                    !student.enrollmentId
                  ) {
                    setStatus(
                      "Reload the student list before removing a student."
                    );
                    return;
                  }

                  setDialog({
                    name,
                    student,
                    classId,
                    classLabel: classTitle(entry),
                  });
                  return;
                }

                openStudentAction(name, student);
              }}
            />
          </AdminStudent>)}
        
                {rosterError && <p role="alert">{rosterError}</p>}{!classRoster.length ? <EmptyState kind="roster"/> : !visibleRoster.length && <p>No students match this search.</p>}</div>
      </AdminCard>;
      break;
    case "Modules":
      content=<AdminCard className="admin-list admin-resource-list"><AdminButton tone="outline" onClick={()=>go("Upload material")}>+ Upload PDF Material</AdminButton>
        <div className="admin-rows">{materials.filter(item=>item.subject===subject).map(item=><button key={item.title} className="admin-row admin-resource" onClick={async () => {
  try {
    const files = await Promise.all(item.files.map(async file => {
      if (file instanceof Blob) return file;

      const response = await fetch(
        "/api/modules/file?file_id=" + encodeURIComponent(file.id),
        { cache: "no-store" }
      );

      if (!response.ok) throw new Error("Could not open the PDF.");

      const blob = await response.blob();

      if (blob.type !== "application/pdf") {
        throw new Error("The server did not return a PDF.");
      }

      return new File([blob], file.name, {
        type: "application/pdf",
      });
    }));

    setPreview({ ...item, files, file: files[0] });
    go("Material preview");
  } catch (error) {
    setStatus("Could not open the PDF. Please try again.");
  }
}}>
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
        <AdminCard>
  <AdminLabel>Assessment records</AdminLabel>
  <h2>Submitted results</h2>

  {!demo && recordsLoading &&
    <p role="status">Loading assessment records...</p>}

  {!demo && recordsError &&
    <p role="alert">{recordsError}</p>}
          {records.length>0 && <div className="admin-record-scroll" role="region" aria-label="Assessment results" tabIndex={0}>
            <table className="admin-table">
  <thead>
    <tr>
      {["Student", "Subject", "Assessment", "Score", "Status"].map(
        value => <th scope="col" key={value}>{value}</th>
      )}
      {!demo && <th scope="col">Actions</th>}
    </tr>
  </thead>
                <tbody>
    {records.map(({id, name, entry, title, score, state}) => (
      <tr key={id}>
        <th scope="row">{name}</th>
        <td>{classTitle(entry)}</td>
        <td>{title}</td>
        <td>{score}</td>
        <td><span className="admin-pill">{state}</span></td>

        {!demo && (
          <td>
            <AdminButton
              tone="plain"
              disabled={!id}
              aria-label={"View answers for " + name + " in " + title}
              onClick={() => setDialog({
                name: "Review submission",
                attemptId: id,
              })}
            >
              View answers
            </AdminButton>
          </td>
        )}
      </tr>
    ))}
  </tbody>
</table>
          </div>}
          {!records.length &&
  (demo || (!recordsLoading && !recordsError)) &&
  <EmptyState kind="records"/>}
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
                <PortalSetting label="Exemption requests" description={teacherRequests.filter(item=>!item.approvedAt && (!item.status || item.status==="Pending")).length+" awaiting review"}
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
{!demo && monitorError ? (
  <p role="alert">{monitorError}</p>
) : !demo && !monitorReady ? (
  <p role="status">Loading assessment progress...</p>
) : (
  <>
    <div className="exam-monitor-progress">
      <span>{submittedCount} of {enrollment} students submitted</span>
      {progress}
    </div>
    <AdminStats values={monitorStats} onSelect={showExamPreview}/>
  </>
)}
            {canViewTabActivity && <p className="exam-monitor-note">{studentsWithTabActivity} {studentsWithTabActivity===1 ? "student" : "students"} with tab-hidden events</p>}
            <div className="admin-buttons">
              <AdminButton
  tone="plain"
  onClick={() => setDialog({
    name: "Visibility events",
    assessmentId: monitorAssessment.id,
  })}
>
  Visibility events
</AdminButton>
              {canRelease(monitorAssessment) && <AdminButton tone="primary" onClick={()=>setDialog({name:"Release scores",assessment:monitorAssessment})}>Release scores</AdminButton>}
              {closeExam}{reopenExam}
            </div>
          </> : <EmptyState kind="monitor"/>}
        </AdminCard>
        <AdminCard className="admin-monitor-list">
<PortalPanelHeading
  label={!demo && (!monitorReady || monitorError)
    ? "Progress unavailable"
    : visibleMonitorStudents.length + " of " + enrollment + " students"}
  title="Student roster"
/>
          {tabs(
  demo
    ? ["All","Submitted","In progress","Not started","Locked","Unlocked"]
    : ["All","Submitted","In progress","Not started","Locked"],
  examFilter,
  setExamFilter
)}
          <div className="admin-rows">{(demo || !monitorError) && visibleMonitorStudents.map(student=><AdminStudent key={student.number} student={student} detail={student.detail}>
              <div className="admin-row-actions">
  {student.status === "Locked" && (
    <AdminButton
      tone="primary"
      disabled={Boolean(unlockingAttempt)}
      onClick={() => unlockMonitoredStudent(student)}
    >
      {unlockingAttempt === student.attemptId ? "Unlocking..." : "Unlock"}
    </AdminButton>
  )}
  <MonitorStatus status={student.status}/>
</div>
            </AdminStudent>)}
{(demo || (monitorReady && !monitorError)) &&
  !visibleMonitorStudents.length &&
  <p>No students in this view.</p>}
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
  content = <>
      {advisoryAnnouncementError && (
      <p role="alert" className="assessment-error">
        {advisoryAnnouncementError}
      </p>
    )}
    {!demo && lockNotificationError && (
      <p role="alert" className="assessment-error">
        {lockNotificationError} New lock alerts may be delayed.
      </p>
    )}

    <NotificationFeed
      items={notifications.items}
      topic="Classroom, support, and sync updates"
      filter={notificationFilter}
      onFilter={setNotificationFilter}
      onReadAll={notifications.markAllRead}
      onClear={() => open("Clear notifications")}
      onOpen={item => {
        notifications.markRead(item.id);

        if (item.assessmentId) {
          setMonitorId(item.assessmentId);
          go("Exam Monitor", item.classId || null);
          setExamFilter(item.monitorFilter || "All");
        } else if (item.advisorySectionId) {
          go("Advisory Class");
          setAdvisoryRequestedSection(item.advisorySectionId);
        } else if (item.recordsId) {
          openRecords(item.recordsId);
        } else if (item.requestId) {
          go("Profile");
          setDialog({
            name: "Review exemption request",
            request: teacherRequests.find(
              request => request.id === item.requestId
            ),
          });
        } else if (item.label) {
          go("Profile");
        }
      }}
    />
  </>;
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
          {currentMaterial && <AdminButton tone="soft" onClick={async () => {
  const nextVisible = !currentMaterial.visible;

  if (!demo) {
    const classId = catalog[currentMaterial.subject]?.[5]?.id;

    if (!currentMaterial.id || !classId) {
      setStatus("Refresh the page before changing visibility.");
      return;
    }

    try {
      const response = await fetch("/api/modules/visibility", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          module_id: currentMaterial.id,
          class_id: classId,
          visible: nextVisible,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setStatus(result.error || "Could not update visibility.");
        return;
      }
    } catch (error) {
      setStatus("Could not connect to the server.");
      return;
    }
  }

  setMaterials(items => items.map(item =>
    item === currentMaterial ? { ...item, visible: nextVisible } : item
  ));
}}>
  {currentMaterial.visible ? "Hide from students" : "Show to students"}
</AdminButton>}
          <AdminButton tone="plain" onClick={()=>go("Modules")}>Back to modules</AdminButton></div>
      </div></>;
      break;
  }

  return <div className="admin-shell" data-admin-page={page}>
    <nav className="admin-nav" aria-label="Admin navigation">
      <button type="button" className="admin-mark" onClick={()=>go("Home")} aria-label="Admin home"><img src="/assets/paez-rail-mark.png" alt=""/></button>
      <div className="admin-nav-primary">{["Home","Classes","Records","Advisory Class"].map(nav)}</div>
      <div className="admin-nav-account">
        <button type="button" className="admin-nav-logout" aria-label="Sign out" aria-haspopup="dialog" onClick={onRequestLogout}>
          <img src="/assets/paez-nav-logout.svg" alt=""/>
        </button>
        {nav("Profile")}
      </div>
    </nav>
    <main className="admin-main">
      <WorkspaceHeader portal="Admin Portal" title={page} unread={notifications.unread}
        current={page==="Notifications"} onOpen={()=>go("Notifications")}/>
      {classWorkspace && <div className="admin-class-tabs">{back("All subjects","Classes")}{tabs(adminClassTabs,page,go)}</div>}
      <div key={page} className="portal-page-content">{content}</div>
    </main>
    <dialog className={dialog?.name==="Clear notifications" ? "portal-dialog" : "admin-dialog"} ref={dialogRef} onCancel={()=>setDialog(null)} aria-labelledby={dialog?.name==="Clear notifications" ? "clear-notifications-title" : "admin-dialog-title"}>
{dialog?.name === "Remove student" && dialog.student ? (
  <RemoveClassStudent
    key={dialog.student.enrollmentId}
    student={dialog.student}
    classId={dialog.classId}
    classLabel={dialog.classLabel}
    onCancel={() => setDialog(null)}
    onRemoved={data => {
      const removedName = dialog.student.name;
      const removedClass = dialog.classLabel;

      setSavedRosters(items => ({
        ...items,
        [data.class_id]: (items[data.class_id] || [])
          .filter(student =>
            student.enrollmentId !== data.enrollment_id
          ),
      }));

      setCatalog(items => items.map(entry =>
        entry[5]?.id === data.class_id
          ? entry.map((value, index) =>
              index === 4
                ? Math.max(0, (Number(value) || 0) - 1)
                : value
            )
          : entry
      ));

      log(
        "Removed student from class",
        removedName + " - " + removedClass
      );

      setDialog(null);
      setStatus(removedName + " was removed from the class.");
    }}
  />
) : dialog?.name === "Review submission" ? (
  <AssessmentSubmissionReview
    key={dialog.attemptId}
    attemptId={dialog.attemptId}
    onClose={() => setDialog(null)}
  />
) : dialog?.name==="Close examination" && monitorAssessment ?
  <ForceCloseAssessment
    assessment={monitorAssessment}
    demo={demo}
    onCancel={() => setDialog(null)}
    onClosed={(closedAt, submittedCount) => {
      setAssessments(items => items.map(item =>
        item.id === monitorAssessment.id
          ? { ...item, closedAt }
          : item
      ));

      log("Closed assessment", monitorAssessment.title);
      setDialog(null);

      setStatus(
        demo
          ? "Assessment closed in demo mode."
          : "Assessment closed. Submitted attempts: " + submittedCount
      );
    }}
  /> :
  dialog?.name === "Reopen assessment" && monitorAssessment ?
  <ReopenAssessment
    key={monitorAssessment.id}
    assessment={monitorAssessment}
    demo={demo}
    onCancel={() => setDialog(null)}
    onReopened={newEnd => {
      setAssessments(items => items.map(item =>
        item.id === monitorAssessment.id
          ? {
              ...item,
              end: newEnd,
              closedAt: null,
            }
          : item
      ));

      log("Reopened assessment", monitorAssessment.title);
      setDialog(null);
      setStatus(
        "Assessment reopened. Generate a new Session PIN."
      );
    }}
  /> :
dialog?.name==="Recovery requests" ?
  <RecoveryRequests onClose={() => setDialog(null)}/> :
  dialog?.name==="Visibility events" ?
  <VisibilityEvents
    assessmentId={dialog.assessmentId}
    onClose={() => setDialog(null)}
  /> :
dialog?.name==="Create class" ?
<CreateClassForm demo={demo} classes={catalog} onCancel={()=>setDialog(null)} onCreate={entry=>{
        setCatalog(items=>[...items,[...entry.slice(0,5),{...entry[5],faculty:facultyName,facultyKey:email}]]);log("Created class",classTitle(entry));setDialog(null);
      }}/> : ["Generate access code","Issue Exemption Token"].includes(dialog?.name) ? <AccessCodeForm key={dialog.request?.id || dialog.name}
        classes={catalog} assessments={assessments} subject={dialog.request?.subject ?? subject}
        student={dialog.student} request={dialog.request}
        initialKind={dialog.name==="Issue Exemption Token" ? "makeup" : "pin"} onCancel={()=>setDialog(dialog.request ? {name:"Review exemption request",request:dialog.request} : null)}
        onGenerate={async data => {
  if (demo) {
    const code = await issueCode(data);

    complete(data.kind === "makeup" ? "Exemption token ready" : "Access code ready", {
      code,
      data,
      detail: classTitle(catalog[data.subject]) + " · " +
        (assessments.find(item => item.id === data.assessmentId)?.title || "Class session") +
        " · " + timestamp(data.start) + " - " + timestamp(data.end) + " PHT",
    });
    return;
  }
if (data.kind === "makeup") {
  if (!data.requestId) {
    throw new Error(
      "Open the student's exemption request before generating a token."
    );
  }

  const response = await fetch(
    "/api/assessments/generate-exemption-token",
    {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({
        request_id: data.requestId,
        start_ms: data.start,
        end_ms: data.end,
      }),
    }
  );

  const result = await response.json();

  if (!response.ok || !result.token) {
    throw new Error(
      result.error || "Could not generate the exemption token."
    );
  }

  const approvedAt = Date.parse(
    result.reviewed_at.replace(" ", "T") + "+08:00"
  );

  setExemptionRequests(items => items.map(item =>
    item.id === data.requestId
      ? {
          ...item,
          status: "Approved",
          approvedAt,
          reviewNote: "",
        }
      : item
  ));

  complete("Exemption token ready", {
    code: result.token,
    data: {...data, serverToken: true},
    detail:
      classTitle(catalog[data.subject]) + " · " +
      (assessments.find(item =>
        item.id === data.assessmentId
      )?.title || "Assessment") +
      " · " + timestamp(data.start) +
      " - " + timestamp(data.end) + " PHT",
  });

  return;
}
  if (data.kind !== "pin" || !data.assessmentId) {
    throw new Error("Select a published assessment and Session PIN.");
  }

  const classId = catalog[data.subject]?.[5]?.id;

  if (!classId) {
    throw new Error("Select a saved class.");
  }

  const response = await fetch("/api/assessments/generate-pin", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      assessment_id: data.assessmentId,
      class_id: classId,
      start_ms: data.start,
      end_ms: data.end,
      until_assessment_end: Boolean(data.untilAssessmentEnd),
    }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || "Could not generate the PIN.");
  }

  complete("Access code ready", {
    code: result.pin,
    data,
    detail: classTitle(catalog[data.subject]) + " · " +
      (assessments.find(item => item.id === data.assessmentId)?.title || "Assessment") +
      " · " + timestamp(scheduleTime(result.starts_at.replace(" ", "T").slice(0, 16))) +
      " - " + timestamp(scheduleTime(result.expires_at.replace(" ", "T").slice(0, 16))) +
      " PHT",
  });
}}/> : dialog?.name==="Exemption requests" ? <>
        <h2 id="admin-dialog-title">Exemption requests</h2>
        {teacherRequests.length ? <div className="admin-rows">{teacherRequests.map(request=><PortalSetting key={request.id}
          icon="paez-records.svg" label={request.studentName} description={classTitle(catalog[request.subject])+" · "+(request.status || (request.approvedAt ? "Approved" : "Awaiting review"))}
          onClick={()=>setDialog({name:"Review exemption request",request})} dialog/>)}</div> : <p>No exemption requests yet.</p>}
        <AdminButton tone="plain" onClick={()=>setDialog(null)}>Done</AdminButton>
      </> : dialog?.name==="Review exemption request" && dialog.request ? <ExemptionReview request={dialog.request}
        entry={catalog[dialog.request.subject]} assessment={assessments.find(item=>item.id===dialog.request.assessmentId)}
                demo={demo}
        key={dialog.request.id}
        onBack={()=>open("Exemption requests")}
        onGenerate={()=>setDialog({
          name:"Issue Exemption Token",
          request:dialog.request,
        })}
        onRejected={result=>{
          const changes = {
            status: "Rejected",
            reviewNote: result.review_note,
          };

          setExemptionRequests(items => items.map(item =>
            item.id === result.id ? {...item, ...changes} : item
          ));

          setDialog(previous =>
            previous?.name === "Review exemption request" &&
            previous.request?.id === result.id
              ? {
                  ...previous,
                  request: {...previous.request, ...changes},
                }
              : previous
          );
        }}
      /> :
      dialog?.name==="Release scores" ? <>
  <h2 id="admin-dialog-title">Release scores?</h2>
  <p>
    Students will be able to view their scores for {dialog.assessment.title}.
  </p>

  {releaseError && <p role="alert">{releaseError}</p>}

  <div className="admin-buttons">
    <AdminButton
      tone="plain"
      disabled={releasingScores}
      onClick={() => {
        setReleaseError("");
        setDialog(null);
      }}
    >
      Cancel
    </AdminButton>

    <AdminButton
      tone="primary"
      disabled={releasingScores}
      onClick={() => releaseScores(dialog.assessment)}
    >
      {releasingScores ? "Releasing..." : "Release scores"}
    </AdminButton>
  </div>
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
<AccountSettings
  key={dialog.name}
  kind={dialog.name}
  account={account}
  email={email}
  verify={verifyActor}
  onSave={async changes => {
    await updateAccount(changes, dialog.name);
    setDialog(null);
    setStatus("Account settings updated.");
  }}
  onClose={() => setDialog(null)}
/>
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
            if(!assessment || !ownsClass(assessment.subject) || results[student.number]?.[id])return false;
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
start:"",end:"",asynchronous:true,shuffleQuestions:false,shuffleChoices:false,autoLockEnabled:true,scoring:"uniform",uniformPoints:"1",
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
    const scheduledMinutes = Math.floor(
    (scheduleTime(draft.end) - scheduleTime(draft.start)) / 60000
  );

  const maximumMinutes =
    Number.isFinite(scheduledMinutes) && scheduledMinutes >= 1
      ? Math.min(300, scheduledMinutes)
      : 0;

  React.useEffect(() => {
    if (!draft.asynchronous || maximumMinutes < 1) return;

    setDraft(current => {
      const minutes = Number(current.minutes);

      return Number.isFinite(minutes) && minutes > maximumMinutes
        ? { ...current, minutes: String(maximumMinutes) }
        : current;
    });
  }, [maximumMinutes, draft.asynchronous]);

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
    function validateTimeLimit() {
    if (!draft.asynchronous) return true;

    const minutes = Number(draft.minutes);

    if (
      !Number.isInteger(minutes) ||
      minutes < 1 ||
      minutes > 300
    ) {
      setError("Enter a whole-number time limit from 1 to 300 minutes.");
      return false;
    }

    if (
      draft.start &&
      draft.end &&
      (maximumMinutes < 1 || minutes > maximumMinutes)
    ) {
      setError(
        maximumMinutes > 0
          ? `The time limit cannot exceed ${maximumMinutes} minutes for this schedule.`
          : "Choose an end time later than the start time."
      );
      return false;
    }

    return true;
  }
  function submit(event) {
    event.preventDefault();
        if (!validateTimeLimit()) return;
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
{initial?.state !== "Published" && (
  <AdminButton
    tone="plain"
    disabled={!catalog[draft.subject]}
    onClick={() => {
      if (validateTimeLimit()) onSave(draft, false);
    }}
  >
    Save draft
  </AdminButton>
)}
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
{draft.asynchronous && (
  <>
    <AdminField
      label="Time limit (minutes)"
      type="number"
      min="1"
      max={maximumMinutes || 1}
      step="1"
      required
      disabled={maximumMinutes < 1}
      value={draft.minutes}
      onChange={event => {
        const value = event.target.value;

        update(
          "minutes",
          value !== "" && Number(value) > maximumMinutes
            ? String(maximumMinutes)
            : value
        );
      }}
    />
    <p role="status">
      {maximumMinutes > 0
        ? `Scheduled allowance: ${scheduledMinutes} minutes. Maximum time limit: ${maximumMinutes} minutes.`
        : "Choose a valid start and end time before setting the time limit."}
    </p>
  </>
)}
              <label className="spec-choice"><input type="checkbox" checked={draft.shuffleQuestions} onChange={event=>update("shuffleQuestions",event.target.checked)}/> <span>Shuffle questions</span></label>
              <label className="spec-choice"><input type="checkbox" checked={draft.shuffleChoices} onChange={event=>update("shuffleChoices",event.target.checked)}/> <span>Shuffle answer options</span></label>
              <label className="spec-choice">
  <input
    type="checkbox"
    checked={draft.autoLockEnabled ?? true}
    onChange={event =>
      update("autoLockEnabled", event.target.checked)
    }
  />
  <span>Automatic locking</span>
</label>
<p>
  When enabled, answering locks after three hidden-page events.
  When disabled, events are recorded without automatically locking.
</p>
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
function ExemptionReview({
  request,
  entry,
  assessment,
  demo,
  onBack,
  onGenerate,
  onRejected,
}) {
  const [attachment, setAttachment] = React.useState("");
  const [confirmReject, setConfirmReject] = React.useState(false);
  const [reviewNote, setReviewNote] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  const submitting = React.useRef(false);

  const pending =
    !request.approvedAt &&
    (!request.status || request.status === "Pending");

  const canReview = classLifecycle(entry) === "Active";

  React.useEffect(() => {
    if (request.supportingFileName) {
      setAttachment(
        "/api/assessments/exemption-file?request_id=" +
        encodeURIComponent(request.id)
      );
      return;
    }

    if (request.file instanceof Blob) {
      const url = URL.createObjectURL(request.file);
      setAttachment(url);
      return () => URL.revokeObjectURL(url);
    }

    setAttachment("");
  }, [request.id, request.supportingFileName, request.file]);

  async function rejectRequest() {
    if (submitting.current || !pending || !canReview) return;

    submitting.current = true;
    setBusy(true);
    setError("");

    try {
      let result = {
        id: request.id,
        status: "Rejected",
        review_note: reviewNote.trim(),
      };

      if (!demo) {
        const response = await fetch(
          "/api/assessments/reject-exemption",
          {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({
              request_id: request.id,
              review_note: reviewNote.trim(),
            }),
          }
        );

        const data = await response.json();

        if (!response.ok || data.status !== "Rejected") {
          throw new Error(
            data.error || "Could not reject the request."
          );
        }

        result = {
          ...data,
          review_note: data.review_note ?? "",
        };
      }

      onRejected(result);
      setConfirmReject(false);
    } catch (error) {
      setError(error.message || "Could not reject the request.");
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return <section className="spec-form">
    <h2 id="admin-dialog-title">
      {confirmReject
        ? "Reject exemption request?"
        : "Review exemption request"}
    </h2>

    <PortalDetails compact rows={[
      ["Student", request.studentName],
      ["Grade level", request.academic?.grade],
      ["Strand", request.academic?.strand],
      ["Section", request.academic?.section],
      ["Subject", entry?.[1]],
      ["Assessment", assessment?.title || request.assessmentTitle],
      ["Requested", timestamp(request.time) + " PHT"],
      ["Status", request.status ||
        (request.approvedAt ? "Approved" : "Awaiting review")],
    ]}/>

    {confirmReject ? <>
      <p>
        Reject this student's make-up access request?
        This decision will not create an assessment attempt.
      </p>

      <AdminField label="Review note (optional)">
        <textarea
          rows={3}
          maxLength={500}
          value={reviewNote}
          disabled={busy}
          onChange={event => setReviewNote(event.target.value)}
          placeholder="Explain why this request is being rejected"
        />
      </AdminField>
    </> : <>
      <div className="admin-inset">
        <strong>Reason</strong>
        <p>{request.reason}</p>
      </div>

      {request.reviewNote && (
        <div className="admin-inset">
          <strong>Review note</strong>
          <p>{request.reviewNote}</p>
        </div>
      )}

      {attachment && (
        <a
          className="admin-button plain"
          href={attachment}
          download={request.supportingFileName || request.file?.name}
        >
          Download {request.supportingFileName || request.file?.name}
        </a>
      )}
    </>}

    {error && (
      <p className="assessment-error" role="alert">{error}</p>
    )}

    <div className="admin-buttons">
      {confirmReject ? <>
        <AdminButton
          tone="plain"
          disabled={busy}
          onClick={() => {
            setConfirmReject(false);
            setError("");
          }}
        >
          Cancel
        </AdminButton>

        <AdminButton
          tone="primary"
          disabled={busy || !pending || !canReview}
          onClick={rejectRequest}
        >
          {busy ? "Rejecting..." : "Confirm rejection"}
        </AdminButton>
      </> : <>
        <AdminButton tone="plain" onClick={onBack}>
          Back to requests
        </AdminButton>

        {pending && (
          <AdminButton
            tone="plain"
            disabled={!canReview}
            onClick={() => {
              setError("");
              setConfirmReject(true);
            }}
          >
            Reject request
          </AdminButton>
        )}

        {(pending || (!demo && request.status === "Approved")) && (
          <AdminButton
            tone="primary"
            disabled={!assessment || !canReview}
            onClick={onGenerate}
          >
            {request.status === "Approved"
              ? "Replace unused token"
              : "Generate token"}
          </AdminButton>
        )}
      </>}
    </div>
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
        {name==="Exemption token ready" && !value.data.serverToken && value.data.studentKey && <AdminButton tone="primary"
          onClick={()=>{if(!onSendToken(value.code,value.data))setCopyStatus("This token is no longer available to send.");}}>Send &amp; notify student</AdminButton>}
        <AdminButton tone="plain" onClick={onCancel}>Done</AdminButton>
      </div><small role="status">{copyStatus}</small></>;
    case "Close examination":
      return form(<p>Close {examTitle}? Students will no longer be able to start it.</p>,
        ()=>{onCloseExam();onComplete("Examination closed",examTitle);},"Close examination","danger filled");
    case "Unlock Student": {
      const {lockedAssessments}=dialog;
      if(!lockedAssessments.length)return <>{summary}<p>This student has no locked assessments in this class.</p>
        <div className="admin-buttons"><AdminButton tone="plain" onClick={onCancel}>Done</AdminButton></div></>;
      return form(<>{summary}{lockedAssessments.length===1 ?
        <p>Allow this student to resume <strong>{lockedAssessments[0].title}</strong>?</p> :
        <p>Allow this student to resume all {lockedAssessments.length} locked assessments in this class?</p>}
        {copyStatus && <p role="alert">{copyStatus}</p>}</>,()=>{
        let didUnlock=false;
        for(const item of lockedAssessments) {
          if(onUnlock(student,item.id))didUnlock=true;
        }
        if(didUnlock)onComplete("Student unlocked",student.name);
        else setCopyStatus("These attempts are no longer locked.");
      },"Unlock student");
    }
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

