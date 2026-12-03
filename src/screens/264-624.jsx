export default function ExemptionTokenRequestPopup() {
  const {demo}=React.useContext(State);
  return (
    <div className="screen-264-624-exemption-token-request-popup" data-node-id="264:624" data-name="Exemption token · Request popup">
      <div className="screen-264-624-popup-heading" data-node-id="264:625" data-name="Popup heading">
        <div className="screen-264-624-title" data-node-id="264:626" data-name="Title">
          <p className="screen-264-624-p" data-node-id="264:627">
            STUDENT SUPPORT
          </p>
          <p className="screen-264-624-p-2" data-node-id="264:628">
            Request exemption token
          </p>
        </div>
        <button className="screen-264-624-close-popup" data-node-id="264:629" data-name="Close popup">
          <p className="screen-264-624-p-3" data-node-id="264:630">
            ×
          </p>
        </button>
      </div>
      <p className="screen-264-624-p-4" data-node-id="264:631">
        {demo ? "Request a temporary token when an approved exemption applies. Your professor will review your request." :
          "Prepare an exemption request with a reason and optional attachment. This preview saves it for your current session."}
      </p>
      <div className="screen-264-624-reason" data-node-id="264:632" data-name="Reason">
        <p className="screen-264-624-p-5" data-node-id="264:633">
          Reason for exemption
        </p>
        <div className="screen-264-624-reason-input" data-node-id="264:634" data-name="Reason input">
          <p className="screen-264-624-p-6" data-node-id="264:635">
            Explain why you need a temporary exemption…
          </p>
        </div>
      </div>
      <div className="screen-264-624-single-attachment-upload" data-node-id="264:636" data-name="Single attachment upload">
        <p className="screen-264-624-p-7" data-node-id="264:637">
          Supporting attachment · Optional
        </p>
        <div className="screen-264-624-choose-one-file" data-node-id="264:638" data-name="Choose one file">
          <p className="screen-264-624-p-8" data-node-id="264:639">{`+  Upload image or PDF`}</p>
          <p className="screen-264-624-p-9" data-node-id="264:640">
            JPG, PNG or PDF · 1 file maximum
          </p>
        </div>
      </div>
      <button className="screen-264-624-submit-exemption-request" data-node-id="264:641" data-name="Submit exemption request">
        <p className="screen-264-624-p-10" data-node-id="264:642">
          Submit request
        </p>
      </button>
      <p className="screen-264-624-p-11" data-node-id="264:643">
        Submitting a request does not issue a token automatically.
      </p>
    </div>
  );
}
