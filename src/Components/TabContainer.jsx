const TabContainer = ({ tabs, activeTab, onTabChange, children }) => {
  return (
    <div className="bg-white rounded-xl border border-gray-200">
      <div className="flex border-b border-gray-200">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`px-6 py-4 text-sm font-medium flex items-center space-x-2 ${
              activeTab === tab.id
                ? `${tab.activeColor || 'text-orange-600'} border-b-2 ${tab.activeBorder || 'border-orange-600'}`
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
};

export default TabContainer;