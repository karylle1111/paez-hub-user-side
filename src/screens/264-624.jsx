export default function ExemptionTokenRequestPopup() {
  const {studentAccount, exemptionOptions, catalog, requestExemption, showOverlay}=React.useContext(State);
  return <ExemptionRequestForm catalog={catalog} student={studentAccount} assessments={exemptionOptions}
    onCancel={()=>showOverlay(null)} onSubmit={requestExemption}/>;
}
