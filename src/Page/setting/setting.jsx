import { Boxes, Briefcase, Building2, KeyRound, RotateCcw, Users } from "lucide-react";
import SettingsManager from "../../Components/settingsManager";
import TabContainer from "../../Components/TabContainer"; 
import { useState } from "react";
import UserManagement from "../userManagement/userManagement";
import ActivityLogManagement from "../ActivityLogManagement/ActivityLogManagement";
import RoleManagement from "../roleManagement/roleManagement";
import JabatanManagement from "../jabatanManagement/jabatanManagement";
import LembagaManagement from "../lembagaManagement/lembagaManagement";

const Settings = () => {
  const [activeTab, setActiveTab] = useState('users');

  const tabs = [
    {
      id: 'users',
      label: 'Pengguna',
      icon: <Users className="w-4 h-4" />,
      activeColor: 'text-orange-600',
      activeBorder: 'border-orange-600',
      component: <UserManagement />
    },
    {
      id: 'roles',
      label: 'Role',
      icon: <KeyRound className="w-4 h-4" />,
      activeColor: 'text-orange-600',
      activeBorder: 'border-orange-600',
      component: <RoleManagement />
    },
    {
      id: 'jabatans',
      label: 'Jabatan',
      icon: <Briefcase className="w-4 h-4" />,
      activeColor: 'text-orange-600',
      activeBorder: 'border-orange-600',
      component: <JabatanManagement />
    },
    {
      id: 'lembaga',
      label: 'Lembaga',
      icon: <Building2 className="w-4 h-4" />,
      activeColor: 'text-orange-600',
      activeBorder: 'border-orange-600',
      component: <LembagaManagement/>
    },
    {
      id: 'logs',
      label: 'Log Aktivitas',
      icon: <RotateCcw className="w-4 h-4" />,
      activeColor: 'text-ora',
      activeBorder: 'border-gray-900',
      component: <ActivityLogManagement />
    },
  ];

  const activeTabData = tabs.find(tab => tab.id === activeTab);

  return (
    <SettingsManager>
      <TabContainer tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab}>
        {activeTabData?.component}
      </TabContainer>
    </SettingsManager>
  );
};

export default Settings;