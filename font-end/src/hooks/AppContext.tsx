// src/context/AppContext.tsx
import React, { createContext, useState, useContext, ReactNode } from "react";
import { TargetUser } from "../lip/Common";


interface AppContextType {
  tabActive: string;
  setTabActive: (tab: string) => void;
  targetChatUser: TargetUser | null;
  setTargetChatUser: (user: TargetUser | null) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Logic tabActive cũ của bạn chuyển vào đây hoặc đồng bộ với App.tsx
  const [tabActive, setTabActive] = useState<string>(localStorage.getItem("tabActive") || "home");
  const [targetChatUser, setTargetChatUser] = useState<TargetUser | null>(null);

  // Lưu tabActive vào localStorage mỗi khi thay đổi
  const handleSetTabActive = (tab: string) => {
      setTabActive(tab);
      localStorage.setItem("tabActive", tab);
  };

  return (
    <AppContext.Provider value={{ 
        tabActive, 
        setTabActive: handleSetTabActive, 
        targetChatUser, 
        setTargetChatUser 
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within an AppProvider");
  return context;
};