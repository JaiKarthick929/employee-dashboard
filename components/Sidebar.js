export default function Sidebar() {
  const menuItems = [
    { label: "Dashboard" },
    { label: "Visitor Management" },
    { label: "Front Office" },
    { label: "CRM" },
    { label: "Service" },
    { label: "Task" },
    { label: "Human Resources" },
    { label: "Asset Management" },
    { label: "Sales" },
    { label: "Purchase" },
    { label: "Production" },
    { label: "Quality Control" },
    { label: "Accounts" },
    { label: "Logistics" },
    { label: "Master" },
    { label: "Reports" },
    { label: "Settings" }
  ];

  return (
    <aside className="app-sidebar">
      <nav className="nav flex-column">
        {menuItems.map((item, idx) => (
          <a key={idx} href="#" className="nav-link">
            <span>{item.label}</span>
          </a>
        ))}
      </nav>
    </aside>
  );
}
