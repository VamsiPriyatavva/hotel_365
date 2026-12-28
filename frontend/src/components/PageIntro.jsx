export function PageIntro({ title, text }) {
  return (
    <section className="page-intro">
      <div className="container">
        <h1 className="page-intro__title">{title}</h1>
        {text && <p className="page-intro__text">{text}</p>}
      </div>
    </section>
  );
}
