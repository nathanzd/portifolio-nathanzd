export function ContactComponent({ labels }) {
  return <form action="https://api.staticforms.xyz/submit" method="post">
    <input  type="hidden" name="accessKey" value="bdeb36f9-35ed-4784-9240-14b75a0b9c62"/>
    {["name", "email", "phone", "subject"].map(field =>
      <input key={field} name={field} required={field !== "phone"}
        type={field === "email" ? "email" : field === "phone" ? "tel" : "text"}
        placeholder={labels[field]} aria-label={labels[field]}/>
    )}
    <textarea rows="4" required name="message" placeholder={labels.message} aria-label={labels.message}/>
    <button>{labels.submit}</button>
  </form>;
}
