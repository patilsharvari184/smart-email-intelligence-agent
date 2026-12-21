function EmptyPage({ title, description, icon: Icon }) {
  return (
    <div className="page-content">
      <section className="content-card empty-page">
        <div className="empty-page-icon">
          <Icon size={30} />
        </div>

        <h3>{title}</h3>
        <p>{description}</p>
      </section>
    </div>
  );
}

export default EmptyPage;
