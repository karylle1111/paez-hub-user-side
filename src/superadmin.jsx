const superadminHome = "System Overview";
const superadminHubs = "Local Hubs & Network";
const superadminSync = "Synchronization";
const superadminNotifications = "Notifications";
const superadminProfile = "Profile";
const superadminAlerts = [
  {id:"offline",category:"Hub connectivity",title:"HUMSS-A Hub is offline",detail:"Last contact at 09:32. The hub will stay queued until it reconnects.",time:"09:32",icon:"hubs",label:"View local hubs",destination:superadminHubs},
  {id:"failed",category:"Synchronization",title:"STEM-A has a failed sync",detail:"An assessment submission timed out and needs to be retried.",time:"09:35",icon:"sync",label:"Open synchronization",destination:superadminSync},
];
const superadminPrimary = [
  ["Overview", "home", [[superadminHome],["Activity logs"]]],
  ["Hubs & Sync", "hubs", [[superadminHubs, "Local Hubs"], [superadminSync, "Synchronization"]]],
  ["People & Access", "people", [
    ["Users & Academic Structure", "People directory"], ["Class archives"], ["Admins & Permissions", "Admins & Permissions"],
  ]],
  ["Storage & Data", "storage", [
    ["Cloud & Storage", "Cloud settings"], ["Hardware settings"], ["Backups & Recovery", "Backups & Recovery"], ["Data Lifecycle", "Data Lifecycle"],
  ]],
  ["Governance", "shield", [
    ["System settings"], ["Security & Audit Logs", "Security & Audit Logs"], ["Maintenance & Updates", "Maintenance & Updates"],
  ]],
  ["Reports", "reports", [["Academic Oversight & Reports"]]],
];
const superadminMoreSections = superadminPrimary.slice(3);
const superadminMorePanel = "More sections";

const superadminIconPaths = {
  people: "M14 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-4M16 3a4 4 0 0 1 0 8M12 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  storage: "M21 6c0 2-4 4-9 4S3 8 3 6s4-4 9-4 9 2 9 4ZM3 6v12c0 2 4 4 9 4s9-2 9-4V6M3 12c0 2 4 4 9 4s9-2 9-4",
  shield: "M12 22s7-3 7-9V5l-7-3-7 3v8c0 6 7 9 7 9Z",
  reports: "M14 2H5v20h14V7l-5-5Zm0 0v5h5M8 12h8m-8 4h8",
  more: "M5 12h.01M12 12h.01M19 12h.01",
};

const superadminMobileLabels = {
  "Hubs & Sync": "Hubs",
  "People & Access": "People",
};

function SuperadminIcon({name}) {
  const path = superadminIconPaths[name];
  if (path) return <svg className="superadmin-icon" width="20" height="20" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={path}/>
  </svg>;
  return <picture className="superadmin-icon">
    <img src={`/assets/superadmin-${name}.svg`} alt=""/>
  </picture>;
}

function SuperadminOverview({open,sync,children}) {
  return <>
    <section className="superadmin-hero">
      <div className="superadmin-hero-inner">
        <div className="superadmin-health-heading"><h2>Hub health</h2></div>
        <dl className="superadmin-health">
          {[["2 of 3","Hubs online"],["56","Connected users"],[sync.pending,"Pending records"],[sync.failed,"Failed sync"]].map(([value,label])=>
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
      </div>
    </section>
    {children}
    <div className="superadmin-columns superadmin-overview">
      <AdminCard className="superadmin-attention">
        <div className="superadmin-section-heading"><h2>Needs attention</h2><SuperadminActions label="Actions for hub alerts"
          actions={sync.failed>0 ? ["View HUMSS-A hub","Review failed sync"] : ["View HUMSS-A hub"]}
          onSelect={action=>open(action==="View HUMSS-A hub" ? "HUMSS-A Hub" : "Retry failed record")}/></div>
        <div className="superadmin-row">HUMSS-A offline · Last seen 09:32</div>
        {sync.failed>0 && <div className="superadmin-row">STEM-A · 1 failed sync needs review</div>}
      </AdminCard>
      <AdminCard className="superadmin-chart">
        <h2>Sync activity</h2>
        <p>Pending records over the last 24 hours</p>
        <div className="superadmin-chart-body">
          <div aria-hidden="true"><span>8</span><span>4</span><span>0</span></div>
          <picture>
            <source media="(max-width: 767px)" srcSet="/assets/superadmin-chart-mobile.svg"/>
            <img src="/assets/superadmin-chart.svg" alt="Pending records peaked at eight and ended at three."/>
          </picture>
        </div>
        <div className="superadmin-chart-time" aria-hidden="true"><span>24h ago</span><span>12h ago</span><span>Now</span></div>
      </AdminCard>
      <AdminCard className="superadmin-storage">
        <div className="superadmin-section-heading"><h2>Storage &amp; backup</h2><SuperadminActions label="Actions for storage and backup" actions={["View cloud backup"]} onSelect={()=>open("Cloud vault backup")}/></div>
        <label>Cloud database · 124 / 500 MB (25%)<progress max="500" value="124"/></label>
        <p>Local SSD · 84 GB free</p>
        <div className="superadmin-row">Last verified backup · Today, 02:00</div>
      </AdminCard>
    </div>
  </>;
}

function SuperadminNotifications({alerts,unread,filter,onFilter,onReadAll,onClear,onOpen}) {
  const unreadCount = alerts.filter(alert=>unread.includes(alert.id)).length;
  const visible = filter==="Unread" ? alerts.filter(alert=>unread.includes(alert.id)) : alerts;
  return <div className="superadmin-notifications">
    <section className="screen-264-1612-notification-overview">
      <div className="screen-264-1612-overview-panel">
        <div aria-hidden="true" className="screen-264-1612-div-10"/>
        <p className="screen-264-1612-p-5">YOUR UPDATES</p>
        <h2 className="screen-264-1612-p-6">Stay in the loop.</h2>
        <p className="screen-264-1612-p-7">You have {unreadCount} unread {unreadCount===1 ? "system alert" : "system alerts"}.</p>
      </div>
    </section>
    <section className="screen-264-1612-notification-feed" aria-label="System alerts">
      <div className="screen-264-1612-feed-controls">
        <div className="screen-264-1612-read-filters" role="group" aria-label="Filter alerts">
          {["All","Unread"].map(label=><button type="button" key={label} aria-pressed={filter===label}
            className={filter===label ? "screen-264-1612-all-filter-selected screen-264-1612-p-8" : "screen-264-1612-unread-filter screen-264-1612-p-9"}
            onClick={()=>onFilter(label)}>{label}{label==="Unread" && unreadCount>0 && <> {unreadCount}</>}</button>)}
        </div>
        <SuperadminActions label="Actions for notifications" actions={["Mark all as read","Clear all"]}
          actionDisabled={action=>action==="Mark all as read" ? !unreadCount : !alerts.length}
          onSelect={action=>action==="Mark all as read" ? onReadAll() : onClear()}/>
      </div>
      {visible.length ? <div className="screen-264-1612-notification-group">
        <div className="screen-264-1612-group-heading">
          <p className="screen-264-1612-p-12">Today</p>
          <p className="screen-264-1612-p-13">{unreadCount} unread</p>
        </div>
        <div className="screen-264-1612-notification-list">
          {visible.map(alert=><article key={alert.id} className="screen-264-1612-notification">
            <div className="screen-264-1612-category-symbol"><SuperadminIcon name={alert.icon}/></div>
            <div className="screen-264-1612-notification-details">
              <div className="screen-264-1612-notification-metadata">
                <p className="screen-264-1612-p-14">{alert.category}</p>
                <p className="screen-264-1612-p-15">{unread.includes(alert.id) && "● "}{alert.time}</p>
              </div>
              <p className="screen-264-1612-p-16">{alert.title}</p>
              <p className="screen-264-1612-p-17">{alert.detail}</p>
              <SuperadminActions label={"Actions for "+alert.title} actions={[alert.label]} onSelect={()=>onOpen(alert)}/>
            </div>
          </article>)}
        </div>
      </div> : <p className="notification-empty">{filter==="Unread" ? "No unread notifications." : "No notifications."}</p>}
    </section>
  </div>;
}

function SuperadminTabs({section,tabs,page,onNavigate}) {
  const nav = React.useRef(null);
  const indicator = React.useRef(null);

  React.useLayoutEffect(()=>{
    const strip = nav.current;
    const active = strip.querySelector('[aria-current="page"]');
    const line = indicator.current;
    const update = ()=>{
      line.style.width = `${active.offsetWidth}px`;
      line.style.transform = `translateX(${active.offsetLeft}px)`;
    };
    update();
    const end = active.offsetLeft + active.offsetWidth;
    if (end > strip.scrollLeft + strip.clientWidth) strip.scrollLeft = end - strip.clientWidth;
    if (active.offsetLeft < strip.scrollLeft) strip.scrollLeft = active.offsetLeft;
    const observer = new ResizeObserver(update);
    observer.observe(strip);
    for (const button of strip.querySelectorAll("button")) observer.observe(button);
    return ()=>observer.disconnect();
  },[page]);

  return <nav ref={nav} className="superadmin-tabs" aria-label={`${section} pages`}>
    {tabs.map(([destination,label=destination])=><button key={destination} type="button"
      aria-current={page===destination ? "page" : undefined} onClick={()=>onNavigate(destination)}>{label}</button>)}
    <span ref={indicator} className="superadmin-tab-indicator" aria-hidden="true"/>
  </nav>;
}

function SuperadminProfile({sync,onNavigate,onRequestLogout,onInvite}) {
  return <>
    <AdminCard className="admin-profile superadmin-profile">
      <span className="admin-avatar" aria-hidden="true">SA</span>
      <div><h2>Superadmin account</h2><p>System administration</p></div>
      <span className="admin-pill">Superadmin</span>
    </AdminCard>
    <div className="admin-grid superadmin-profile-panels">
      <AdminCard>
        <AdminLabel>System status</AdminLabel>
        <h2>Hub &amp; Sync</h2>
        <dl className="admin-rows">
          <div className="admin-row admin-setting"><dt>Pending records</dt><dd>{sync.pending}</dd></div>
          <div className="admin-row admin-setting"><dt>Failed syncs</dt><dd>{sync.failed}</dd></div>
        </dl>
        <AdminButton tone="primary" onClick={()=>onNavigate(superadminSync)}>View synchronization</AdminButton>
      </AdminCard>
      <AdminCard>
        <AdminLabel>Security &amp; access</AdminLabel>
        <h2>Account settings</h2>
        <div className="admin-rows">
          <button className="admin-row admin-setting" type="button" onClick={()=>onNavigate("Admins & Permissions")}>
            <strong>Admins &amp; Permissions</strong><span>Manage access</span>
          </button>
          <button className="admin-row admin-setting" type="button" onClick={()=>onNavigate("Security & Audit Logs")}>
            <strong>Security &amp; Audit Logs</strong><span>Review activity</span>
          </button>
          <button className="admin-row admin-setting" type="button" aria-haspopup="dialog" onClick={onInvite}>
            <strong>Invite staff</strong><span>Create an invite code</span>
          </button>
        </div>
        <AdminButton tone="danger filled" aria-haspopup="dialog" onClick={onRequestLogout}>Sign out</AdminButton>
      </AdminCard>
    </div>
  </>;
}

function SuperadminModalClose({onClose,disabled}) {
  return <button type="button" className="superadmin-modal-close" onClick={onClose} disabled={disabled}>Close <span aria-hidden="true">×</span></button>;
}

function SuperadminInvite({onCreate,onClose}) {
  const [code,setCode] = React.useState("");
  const [error,setError] = React.useState("");

  function submit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const email = fields.get("email").trim().toLowerCase();
    if (!gmailPattern.test(email)) return setError("Enter an address ending in @gmail.com.");
    const inviteCode = onCreate(fields.get("role"),email);
    if (!inviteCode) return setError("An account already exists for that email.");
    setCode(inviteCode);
  }

  return <>
    <h2 id="superadmin-dialog-title">{code ? "Staff invite ready" : "Invite staff"}</h2>
    {code ? <>
      <p>Share this single-use code with the recipient. It works in this preview until you refresh.</p>
      <div className="superadmin-modal-card">
        <AdminField label="Invite code" readOnly value={code} onFocus={event=>event.currentTarget.select()}/>
      </div>
      <div className="admin-buttons"><AdminButton tone="primary" onClick={onClose}>Done</AdminButton></div>
    </> : <form onSubmit={submit}>
      <div className="superadmin-modal-card">
        <AdminField label="Staff email" type="email" name="email" required/>
        <AdminField label="Portal role"><select name="role"><option>Admin</option><option>Superadmin</option></select></AdminField>
        {error && <p className="staff-invite-error" role="alert">{error}</p>}
      </div>
      <div className="admin-buttons"><AdminButton type="submit" tone="primary">Create invite</AdminButton>
        <AdminButton onClick={onClose}>Cancel</AdminButton></div>
    </form>}
  </>;
}

function SuperadminActions({actions,onSelect,actionDisabled=()=>false,label="Actions"}) {
  const trigger=React.useRef(null);
  const popup=React.useRef(null);
  const id=React.useId();
  const [open,setOpen]=React.useState(false);
  React.useEffect(()=>{
    const menu=popup.current;
    const update=()=>setOpen(menu.matches(":popover-open"));
    const closeOnMove=event=>{
      if(menu.matches(":popover-open") && (!(event.target instanceof Node) || !menu.contains(event.target)))menu.hidePopover();
    };
    menu.addEventListener("toggle",update);
    window.addEventListener("scroll",closeOnMove,true);
    window.addEventListener("resize",closeOnMove);
    return ()=>{
      menu.removeEventListener("toggle",update);
      window.removeEventListener("scroll",closeOnMove,true);
      window.removeEventListener("resize",closeOnMove);
    };
  },[]);
  function position() {
    const anchor=trigger.current.getBoundingClientRect();
    const menu=popup.current;
    const {innerWidth,innerHeight}=window;
    menu.style.left=Math.max(8,Math.min(anchor.right-menu.offsetWidth,innerWidth-menu.offsetWidth-8))+"px";
    menu.style.top=(anchor.bottom+menu.offsetHeight+6<=innerHeight-8 ? anchor.bottom+6 : Math.max(8,anchor.top-menu.offsetHeight-6))+"px";
  }
  function toggle() {
    const menu=popup.current;
    if(menu.matches(":popover-open"))menu.hidePopover();
    else {
      trigger.current.focus({preventScroll:true});
      menu.showPopover({source:trigger.current});
      position();
      menu.querySelector("button:not(:disabled)")?.focus({preventScroll:true});
    }
  }
  return <div className="superadmin-actions-menu">
    <button type="button" className="superadmin-actions-trigger" ref={trigger} aria-expanded={open} aria-controls={id} aria-label={label} title={label} onClick={toggle}>
      <SuperadminIcon name="more"/>
    </button>
    <div id={id} ref={popup} popover="auto" className="superadmin-actions-popup">
      {actions.map(action=><button type="button" key={action} className="superadmin-row" disabled={actionDisabled(action)} onClick={()=>{
        popup.current.hidePopover();
        trigger.current.focus();
        onSelect(action);
      }}>{action}</button>)}
    </div>
  </div>;
}

function SuperadminPortal({sync,setSync,onSyncPending,onRequestLogout,onCreateInvite,governance}) {
  const [page,setPage] = React.useState(superadminHome);
  const [panel,setPanel] = React.useState(null);
  const [notice,setNotice] = React.useState(null);
  const [unread,setUnread] = React.useState(()=>superadminAlerts.map(alert=>alert.id));
  const [cleared,setCleared] = React.useState(false);
  const [filter,setFilter] = React.useState("All");
  const dialog = React.useRef(null);
  const workflow = superadminWorkflows[panel];
  const decisions = workflow?.controls.filter(([,outcome])=>outcome) ?? [];
  const {eyebrow,headline,description,heading,rows,actions} = superadminPages[page] ?? {};
  const [section,,tabs=[]] = superadminPrimary.find(([, , destinations])=>destinations.some(([destination])=>page===destination)) ?? [];
  const moreIsCurrent = superadminMoreSections.some(([label])=>section===label);
  const alerts = cleared ? [] : superadminAlerts.filter(alert=>alert.id!=="failed" || sync.failed>0);
  const unreadCount = alerts.filter(alert=>unread.includes(alert.id)).length;
  const syncRows = page===superadminSync ? [
    `STEM-A · ${sync.pending} pending · ${sync.failed} failed`,
    rows[1],
    sync.assignment ? `HUMSS-A · Offline · Conflict resolved to ${sync.assignment}` : rows[2],
    rows[3],
  ] : rows;

  React.useEffect(()=>{
    if (panel && !dialog.current.open) dialog.current.showModal();
    if (!panel && dialog.current.open) dialog.current.close();
  },[panel]);
  React.useEffect(()=>{
    if (!notice) return;
    const timer = setTimeout(()=>setNotice(null), 4500);
    return ()=>clearTimeout(timer);
  },[notice]);

  function close() {
    setPanel(null);
  }

  function navigate(destination) {
    close();
    setPage(destination);
    window.scrollTo(0,0);
  }

  function completeWorkflow(label,outcome) {
    if(panel==="Sync all nodes")onSyncPending();
    if(panel==="Retry failed record")setSync(previous=>({...previous,failed:0}));
    if(panel==="Inspect & resolve conflict")setSync(previous=>({...previous,assignment:label==="Keep local value" ? "STEM-B" : "STEM-A"}));
    close();
    setNotice({message:outcome});
  }

  function actionDisabled(action) {
    return (action==="Sync all nodes" && sync.pending===0) ||
      (action==="Retry failed record" && sync.failed===0) ||
      (action==="Inspect & resolve conflict" && sync.assignment!==null);
  }

  return <div className="admin-shell superadmin-shell">
    <nav className="admin-nav superadmin-nav" aria-label="Superadmin navigation">
      <button className="admin-mark" type="button" onClick={()=>navigate(superadminHome)} aria-label="System Overview">
        <img src="/assets/paez-rail-mark.png" width="46" height="46" alt=""/>
      </button>
      <div className="admin-nav-primary">
        {superadminPrimary.map(([label,icon,[[destination]]],index)=><button type="button" key={label}
          className={index>=3 ? "superadmin-desktop-section" : undefined}
          aria-label={label} title={label} aria-current={section===label ? "true" : undefined}
          onClick={()=>{ if (section!==label) navigate(destination); }}>
          <span><SuperadminIcon name={icon}/></span>
          <b className="superadmin-desktop-label">{label}</b>
          <b className="superadmin-mobile-label">{superadminMobileLabels[label] ?? label}</b>
        </button>)}
      </div>
      <button className="superadmin-more-tab" type="button" aria-haspopup="dialog"
        aria-expanded={panel===superadminMorePanel} aria-current={moreIsCurrent ? "true" : undefined}
        onClick={()=>setPanel(superadminMorePanel)}>
        <span><SuperadminIcon name="more"/></span>More
      </button>
      <div className="admin-nav-account">
        <button className="admin-nav-logout" type="button" aria-label="Sign out" title="Sign out" aria-haspopup="dialog" onClick={onRequestLogout}>
          <img src="/assets/paez-nav-logout.svg" alt=""/>
        </button>
        <button type="button" aria-current={page===superadminProfile ? "page" : undefined} onClick={()=>navigate(superadminProfile)}>
          <span><AdminIcon name="Profile"/></span>Profile
        </button>
      </div>
    </nav>
    <main className="admin-main">
      <header className="admin-header">
        <span className="admin-mobile-mark"><img src="/assets/paez-mobile-mark.svg" alt=""/></span>
        <div><p>Superadmin Portal</p><h1>{page}</h1></div>
        <div className="admin-hub">
          <button type="button" aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : "Notifications"}
            aria-current={page===superadminNotifications ? "page" : undefined} onClick={()=>navigate(superadminNotifications)}>
            <SuperadminIcon name="bell"/>{unreadCount>0 && <span aria-hidden="true">{unreadCount}</span>}
          </button>
        </div>
      </header>
      {tabs.length > 1 && <SuperadminTabs key={section} section={section} tabs={tabs} page={page} onNavigate={navigate}/>}
      <div key={page} className="portal-page-content">
      {page===superadminHome ? <SuperadminOverview open={setPanel} sync={sync}><ActivityLog {...governance}/></SuperadminOverview> :
        page==="Activity logs" || page==="Security & Audit Logs" ? <ActivityLog {...governance}/> :
        page==="Users & Academic Structure" ? <PeopleDirectory {...governance}/> :
        page==="Class archives" || page==="Data Lifecycle" ? <ClassArchive {...governance}/> :
        page==="Cloud & Storage" || page==="Hardware settings" ? <InfrastructureSettings kind={page} sync={sync}
          backup={governance.backupSnapshots[page]} onBackup={()=>governance.previewBackup(page)}/> :
        page==="System settings" ? <SupportDesk {...governance}/> :
        page===superadminProfile ? <SuperadminProfile sync={sync} onNavigate={navigate} onRequestLogout={onRequestLogout}
          onInvite={()=>setPanel("Invite staff")}/> :
        page===superadminNotifications ? <SuperadminNotifications alerts={alerts} unread={unread} filter={filter}
          onFilter={setFilter} onReadAll={()=>setUnread([])} onClear={()=>setPanel("Clear notifications")}
          onOpen={alert=>{setUnread(items=>items.filter(id=>id!==alert.id));navigate(alert.destination);}}/> : <>
        <section className="superadmin-hero">
          <div className="superadmin-hero-inner">
            <p>{eyebrow}</p><h2>{page===superadminSync ? `${sync.pending} pending · ${sync.failed} failed · ${sync.assignment ? 0 : 1} conflicts` : headline}</h2><p>{description}</p>
          </div>
        </section>
          <AdminCard>
            <div className="superadmin-section-heading">
              <h2>{heading}</h2>
              {actions.length>0 && <SuperadminActions actions={actions} actionDisabled={actionDisabled} onSelect={setPanel}/>}
            </div>
            {syncRows.map(row=>Array.isArray(row)
              ? <div className="superadmin-row superadmin-section-heading" key={row[0]}>
                  <div><strong>{row[0]}</strong><small>{row[1]}</small></div>
                  <SuperadminActions label={"Actions for "+row[0]} actions={["View details"]} onSelect={()=>setPanel(row[2])}/>
                </div>
              : <div className="superadmin-row" key={row}>{row}</div>)}
          </AdminCard>
      </>}
      </div>
    </main>
    <dialog ref={dialog} className="admin-dialog superadmin-modal"
      aria-labelledby="superadmin-dialog-title"
      aria-describedby={workflow ? "superadmin-dialog-details" : undefined} onCancel={close}>
      {panel && <SuperadminModalClose onClose={close}/>}
      {panel==="Invite staff" ? <SuperadminInvite onCreate={onCreateInvite} onClose={close}/> :
        panel===superadminMorePanel ? <>
        <h2 id="superadmin-dialog-title">More sections</h2>
        <div className="superadmin-modal-card superadmin-more-links">
          {superadminMoreSections.map(([label,icon,[[destination]]])=><button key={label} type="button"
            aria-current={section===label ? "true" : undefined} onClick={()=>section===label ? close() : navigate(destination)}>
            <SuperadminIcon name={icon}/>{label}
          </button>)}
        </div>
        <div className="admin-buttons"><AdminButton tone="primary" onClick={close}>Close</AdminButton></div>
      </> : workflow ? <>
        <h2 id="superadmin-dialog-title">{workflow.title}</h2>
        <div className="superadmin-modal-card" id="superadmin-dialog-details">
          <AdminLabel>Details</AdminLabel>
          <ul className="superadmin-modal-values">
            {workflow.details.map(line=><li key={line}>{line}</li>)}
          </ul>
        </div>
        <div className="admin-buttons">
          {decisions.length ? <>
            {decisions.map(([label,outcome])=><AdminButton key={label} type="button" tone={decisions.length===1 ? "primary" : "soft"}
              onClick={()=>completeWorkflow(label,outcome)}>{label}</AdminButton>)}
            <AdminButton onClick={close}>Cancel</AdminButton>
          </> : <AdminButton tone="primary" onClick={close}>{workflow.controls[0]?.[0] || "Close"}</AdminButton>}
        </div>
      </> : panel==="Clear notifications" && <>
        <h2 id="superadmin-dialog-title">Clear all notifications?</h2>
        <div className="superadmin-modal-card">This clears the notification list in this preview.</div>
        <div className="admin-buttons">
          <AdminButton tone="primary" onClick={()=>{setCleared(true);setUnread([]);close();}}>Clear all</AdminButton>
          <AdminButton onClick={close}>Cancel</AdminButton>
        </div>
      </>}
    </dialog>
    <div className="superadmin-status" role="status">{notice && <div className="portal-status">{notice.message}</div>}</div>
  </div>;
}
