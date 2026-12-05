const imgGroup10 = "./assets/5a8bf926-e2cf-497b-a46b-4b8c85d34621.svg";
const imgGroup17 = "./assets/5587ca19-0545-49c7-bbd7-c367e4328bca.svg";
const imgIcon = "./assets/3a5010af-1d03-4cae-9d5c-6a9838bad51a.svg";
const imgIcon1 = "./assets/5b34b89e-1905-4186-8f16-f5a03c1f8d3e.svg";
const imgIcon2 = "./assets/11103be9-72f5-4637-b82f-fd9c0a988551.svg";

export default function LoginPagePolished() {
  const {role, openStaffAccess, signIn, openStaffInvite, openStaffWorkspace, validateEmail} = React.useContext(State);
  const [errors, setErrors] = React.useState({});
  const [busy, setBusy] = React.useState(false);
  const [showPassword,setShowPassword] = React.useState(false);
  const rememberKey="paez.remember-email."+role;
  const [rememberedEmail] = React.useState(()=>{
    try {return localStorage.getItem(rememberKey) || "";}
    catch {return "";}
  });
  const isStudent = role === "Student";

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const username = form.elements.username.value.trim();
    const password = form.elements.password.value;
    const remember = form.elements.remember.checked;
    const nextErrors = {};
    if (!validateEmail(username)) nextErrors.username = emailDomainMessage(role);
    if (!password.trim()) nextErrors.password = "Enter your password.";
    setErrors(nextErrors);
    const firstInvalid = Object.keys(nextErrors)[0];
    if (firstInvalid) {
      form.elements.namedItem(firstInvalid).focus();
      return;
    }
    setBusy(true);
    try {
      const message = await signIn(username,password);
      if (message) setErrors({password:message});
      else {
        try {
          if(remember)localStorage.setItem(rememberKey,username.toLowerCase());
          else localStorage.removeItem(rememberKey);
        } catch {}
      }
    } catch {
      setErrors({password:"Sign-in is unavailable in this preview. Try again."});
    } finally {
      setBusy(false);
    }
  }

  function clearError(event) {
    const {name} = event.currentTarget;
    setErrors(previous => previous[name] ? {...previous, [name]:undefined} : previous);
  }
  return (
    <div className="screen-264-16-login-page-polished" data-node-id="264:16" data-name="login page · Polished">
      <div className="screen-264-16-main-content" data-node-id="264:17" data-name="Main Content">
        <div className="screen-264-16-header" data-node-id="264:18" data-name="Header">
          <div className="screen-264-16-name-n-header" data-node-id="264:19" data-name="name n header">
            <p className="screen-264-16-p" data-node-id="264:20">
              {role} Portal
            </p>
            <p className="screen-264-16-p-2" data-node-id="264:21">
              PAEZ
            </p>
            <div className="screen-264-16-ver-2" data-node-id="264:22" data-name="ver 2">
              <div className="screen-264-16-div" data-node-id="264:23">
                <img alt="" className="screen-264-16-img" src={imgGroup10} />
              </div>
            </div>
          </div>
          <div className="screen-264-16-dark-simplified-w-bg" data-node-id="264:32" data-name="dark simplified w/ bg">
            <div aria-hidden className="screen-264-16-div-2" />
            <div className="screen-264-16-emerald-surface" data-node-id="264:33" data-name="Emerald surface">
              <div aria-hidden className="screen-264-16-div-3" />
              <div className="screen-264-16-div-4" />
            </div>
            <div className="screen-264-16-div-5" data-node-id="264:34">
              <img alt="" className="screen-264-16-img" src={imgGroup17} />
            </div>
            <div className="screen-264-16-div-6" />
          </div>
        </div>
        <div className="screen-264-16-container" data-node-id="264:42" data-name="Container">
          <div className="access-login-marks">
            <span className="access-login-seal">
              <img src="/assets/paez-school-seal.jpg" alt="Timoteo Paez Integrated School"/>
            </span>
            <img src="/assets/paez-form-mark.png" width="36" height="31" alt="PAEZ Hub"/>
          </div>
          <div className="screen-264-16-loginform" data-node-id="264:43" data-name="LoginForm">
            <div className="screen-264-16-container-2" data-node-id="264:44" data-name="Container">
              <p className="screen-264-16-p-3" data-node-id="264:45">
                {role.toUpperCase()} ACCESS
              </p>
              <div className="screen-264-16-heading-2" data-node-id="264:46" data-name="Heading 2">
                <h1 className="screen-264-16-p-4" data-node-id="264:47">
                  Welcome back
                </h1>
              </div>
              <div className="screen-264-16-paragraph" data-node-id="264:48" data-name="Paragraph">
                <p className="screen-264-16-p-5" data-node-id="264:49">
                  {isStudent ? "Log in to continue to your classroom dashboard." : `Sign in to your ${role.toLowerCase()} workspace.`}
                </p>
              </div>
            </div>
            <div className="screen-264-16-form-margin" data-node-id="264:50" data-name="Form:margin">
              <form className="screen-264-16-form" data-node-id="264:51" data-name="Form" aria-busy={busy} noValidate onSubmit={submit}>
                <div className="screen-264-16-label" data-node-id="264:52" data-name="Label">
                  <div className="screen-264-16-text" data-node-id="264:53" data-name="Text">
                    <label htmlFor="sign-in-username" className="screen-264-16-p-6" data-node-id="264:54">
                      {emailLabel(role)}
                    </label>
                  </div>
                  <div className="screen-264-16-container-3" data-node-id="264:55" data-name="Container">
                    <div aria-hidden className="screen-264-16-div-7" />
                    <div className="screen-264-16-icon" data-node-id="264:56" data-name="Icon">
                      <img alt="" className="screen-264-16-img" src={imgIcon} />
                    </div>
                    <div className="screen-264-16-text-input field-frame" data-node-id="264:59">
                      <input className="field-control" id="sign-in-username" name="username" autoComplete="username" inputMode="email" autoCapitalize="none" spellCheck={false} required defaultValue={rememberedEmail}
                        placeholder={"Enter your "+emailLabel(role).toLowerCase()} aria-invalid={Boolean(errors.username)}
                        aria-describedby={errors.username ? "sign-in-username-error" : undefined} onChange={clearError}/>
                    </div>
                    <div className="screen-264-16-div-8" />
                  </div>
                  {errors.username && <p className="sign-in-field-error" id="sign-in-username-error" role="alert">{errors.username}</p>}
                </div>
                <div className="screen-264-16-label-2" data-node-id="264:61" data-name="Label">
                  <div className="screen-264-16-text" data-node-id="264:62" data-name="Text">
                    <label htmlFor="sign-in-password" className="screen-264-16-p-6" data-node-id="264:63">
                      Password
                    </label>
                  </div>
                  <div className="screen-264-16-container-3" data-node-id="264:64" data-name="Container">
                    <div aria-hidden className="screen-264-16-div-7" />
                    <div className="screen-264-16-icon" data-node-id="264:65" data-name="Icon">
                      <img alt="" className="screen-264-16-img" src={imgIcon1} />
                    </div>
                    <div className="screen-264-16-password-input field-frame spec-password" data-node-id="264:68">
                      <input className="field-control" id="sign-in-password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required
                        placeholder="Enter your password" aria-invalid={Boolean(errors.password)}
                        aria-describedby={errors.password ? "sign-in-password-error" : undefined} onChange={clearError}/>
                      <button type="button" aria-pressed={showPassword} aria-label={showPassword ? "Hide password" : "Show password"} onClick={()=>setShowPassword(value=>!value)}><PasswordEye visible={showPassword}/></button>
                    </div>
                    <div className="screen-264-16-div-8" />
                  </div>
                  {errors.password && <p className="sign-in-field-error" id="sign-in-password-error" role="alert">{errors.password}</p>}
                </div>
                <div className="screen-264-16-container-4" data-node-id="264:70" data-name="Container">
                  <label className="screen-264-16-label-3" data-node-id="264:71" data-name="Label" htmlFor="remember-email">
                    <input className="portal-checkbox" id="remember-email" name="remember" type="checkbox" defaultChecked={Boolean(rememberedEmail)}/>
                    <span className="screen-264-16-p-8">Remember me</span>
                  </label>
                  <button type="button" className="screen-264-16-button portal-text-action" data-node-id="264:78" data-name="Button">
                    <p className="screen-264-16-p-9" data-node-id="264:79">
                      Forgot password?
                    </p>
                  </button>
                </div>
                <button type="submit" className="screen-264-16-button-2 portal-cta" disabled={busy}>
                  <span className="screen-264-16-p-10" data-node-id="264:81">
                    Log in to portal
                  </span>
                  <span className="screen-264-16-icon-2" data-node-id="264:82" data-name="Icon">
                    <img alt="" className="screen-264-16-img" src={imgIcon2} />
                  </span>
                </button>
              </form>
            </div>
            {isStudent && <a className="screen-264-16-container-margin" data-node-id="264:84" data-name="Container:margin">
              <div className="screen-264-16-container-5" data-node-id="264:85" data-name="Container">
                <div className="screen-264-16-text-2" data-node-id="264:86" data-name="Text">
                  <p className="screen-264-16-p-11" data-node-id="264:87">
                    No account yet?
                  </p>
                </div>
                <div className="screen-264-16-button portal-text-action" data-node-id="264:88" data-name="Button">
                  <p className="screen-264-16-p-9" data-node-id="264:89">
                    Create student account
                  </p>
                </div>
              </div>
            </a>}
            {isStudent
              ? <div className="staff-signin-footer">
                  <button type="button" className="access-role-switch" aria-haspopup="dialog" onClick={openStaffAccess}>Staff sign-in</button>
                  <button type="button" className="access-role-switch" onClick={openStaffWorkspace}>Open student demo</button>
                </div>
              : <div className="staff-signin-footer">
                  <button type="button" className="access-role-switch" disabled={busy} onClick={openStaffAccess}>Change portal</button>
                  <button type="button" className="access-role-switch" disabled={busy} onClick={openStaffInvite}>Accept staff invite</button>
                  <button type="button" className="access-role-switch" disabled={busy} onClick={openStaffWorkspace}>Open demo workspace</button>
                </div>}
          </div>
        </div>
      </div>
    </div>
  );
}
