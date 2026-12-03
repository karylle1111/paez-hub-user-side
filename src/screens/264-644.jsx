const imgEllipse1 = "./assets/20b3765c-3524-48e2-8c6c-5b9c04770060.svg";
const imgGroup17 = "./assets/2e60aad7-7064-4ef3-95a9-669facedd2ff.svg";
const imgBell = "./assets/89de79c7-2c27-491d-9914-2d5f2e1891b6.svg";
const imgIcon3 = "./assets/f8c0e40a-2a8d-44d1-a769-cd50b6d5271b.svg";
const imgIcon4 = "./assets/c31a4f78-732d-41c5-adad-2347126c68ca.svg";
const imgIcon5 = "./assets/d73eb7de-2003-4c05-94e3-543b61b6e38e.svg";
const imgIcon6 = "./assets/e4613246-a233-43da-b286-9b6853a984d1.svg";

export default function TasksPagePolished() {
  const {taskBoard}=React.useContext(State);
  return (
    <div className="screen-264-644-tasks-page-polished" data-node-id="264:644" data-name="tasks page · Polished">
      <div className="screen-264-644-main-content" data-node-id="264:645" data-name="Main Content">
        <div className="screen-264-644-header" data-node-id="264:646" data-name="Header">
          <div className="screen-264-644-container" data-node-id="264:647" data-name="Container">
            <div aria-hidden className="screen-264-644-div" />
            <div className="screen-264-644-div-2" data-node-id="264:648">
              <div className="screen-264-644-div-3">
                <img alt="" className="screen-264-644-img" src={imgEllipse1} />
              </div>
            </div>
            <p className="screen-264-644-p" data-node-id="264:649">
              Hub Connected
            </p>
            <div className="screen-264-644-div-4" />
          </div>
          <div className="screen-264-644-name-n-header" data-node-id="264:650" data-name="name n header">
            <p className="screen-264-644-p-2" data-node-id="264:651">
              Student Portal
            </p>
            <p className="screen-264-644-p-3" data-node-id="264:652">
              Assessments
            </p>
          </div>
          <div className="screen-264-644-dark-simplified-w-bg" data-node-id="264:653" data-name="dark simplified w/ bg">
            <div aria-hidden className="screen-264-644-div-5" />
            <div className="screen-264-644-emerald-surface" data-node-id="264:654" data-name="Emerald surface">
              <div aria-hidden className="screen-264-644-div-6" />
              <div className="screen-264-644-div-7" />
            </div>
            <div className="screen-264-644-div-8" data-node-id="264:655">
              <img alt="" className="screen-264-644-img-2" src={imgGroup17} />
            </div>
            <div className="screen-264-644-div-9" />
          </div>
          <a className="screen-264-644-notification-button" data-node-id="264:663" data-name="Notification Button">
            <div aria-hidden className="screen-264-644-div-10" />
            <div className="screen-264-644-bell" data-node-id="264:664" data-name="bell">
              <img alt="" className="screen-264-644-img-2" src={imgBell} />
            </div>
            <div className="screen-264-644-div-4" />
          </a>
        </div>
        <div className="screen-264-644-container-2" data-node-id="264:666" data-name="Container">
          <div className="student-revision-stack">{taskBoard}</div>
        </div>
      </div>
      <div className="screen-264-644-navigation" data-node-id="264:738" data-name="Navigation">
        <div aria-hidden className="screen-264-644-div-17" />
        <a className="screen-264-644-button-2" data-node-id="264:739" data-name="Button">
          <div className="screen-264-644-icon-4" data-node-id="264:740" data-name="Icon">
            <img alt="" className="screen-264-644-img-2" src={imgIcon3} />
          </div>
          <div className="screen-264-644-text-3" data-node-id="264:743" data-name="Text">
            <p className="screen-264-644-p-19" data-node-id="264:744">
              Home
            </p>
          </div>
        </a>
        <a className="screen-264-644-button-3" data-node-id="264:745" data-name="Button">
          <div className="screen-264-644-icon-4" data-node-id="264:746" data-name="Icon">
            <img alt="" className="screen-264-644-img-2" src={imgIcon4} />
          </div>
          <div className="screen-264-644-text-4" data-node-id="264:749" data-name="Text">
            <p className="screen-264-644-p-19" data-node-id="264:750">
              Classes
            </p>
          </div>
        </a>
        <div className="screen-264-644-div-18" data-node-id="264:751">
          <button className="screen-264-644-button-4" data-name="Button">
            <div className="screen-264-644-icon-transform" data-node-id="264:752" data-name="Icon:transform">
              <div className="screen-264-644-icon-5" data-node-id="264:753" data-name="Icon">
                <div className="screen-264-644-div-19">
                  <img alt="" className="screen-264-644-img" src={imgIcon5} />
                </div>
              </div>
            </div>
            <div className="screen-264-644-text-5" data-node-id="264:756" data-name="Text">
              <p className="screen-264-644-p-20" data-node-id="264:757">
                Tasks
              </p>
            </div>
          </button>
        </div>
        <a className="screen-264-644-button-5" data-node-id="264:758" data-name="Button">
          <div className="screen-264-644-icon-4" data-node-id="264:759" data-name="Icon">
            <img alt="" className="screen-264-644-img-2" src={imgIcon6} />
          </div>
          <div className="screen-264-644-text-6" data-node-id="264:762" data-name="Text">
            <p className="screen-264-644-p-19" data-node-id="264:763">
              Profile
            </p>
          </div>
        </a>
        <div className="screen-264-644-div-20" />
      </div>
    </div>
  );
}
