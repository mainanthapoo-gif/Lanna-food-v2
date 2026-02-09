
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-emerald-800 text-white p-6 shadow-lg rounded-b-3xl mb-6">
      <div className="flex items-center gap-3">
        <div className="bg-white p-2 rounded-xl shadow-inner text-2xl">
          🏔️
        </div>
        <div>
          <h1 className="text-2xl font-bold heading-font tracking-tight">Lanna Food</h1>
          <p className="text-emerald-100 text-sm">ตัวช่วยแปลภาษาถิ่นเมนูอาหารเหนือ</p>
        </div>
      </div>
    </header>
  );
};

export default Header;
