import { Tabs } from "antd";

// Shared layout for the admin, owner and renter dashboards: a title and tabs inside a card.
// greeting + name: the name is kept out of browser translation (see UserChip).
const DashboardLayout = ({ title, greeting, name, subtitle, items, activeKey, onChange, children }) => (
  <div className="mx-auto max-w-7xl px-4 py-8 md:px-6">
    <div className="mb-5">
      <h1 className="text-2xl font-bold text-zinc-50">
        {name ? (
          <>
            <span>{greeting}</span> <span translate="no">{name}</span>
          </>
        ) : (
          title
        )}
      </h1>
      {subtitle && <p className="mt-1 text-sm text-zinc-400">{subtitle}</p>}
    </div>
    <div className="card p-4 sm:p-6">
      {children}
      {items && <Tabs items={items} activeKey={activeKey} onChange={onChange} />}
    </div>
  </div>
);

export default DashboardLayout;
