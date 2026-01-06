
import React, { useState } from 'react';
import CopywritingDashboard from './CopywritingDashboard';
import { Barcode } from './EditorialUtils';

const EditorialLab: React.FC = () => {
  return (
    <div className="space-y-12 text-left animate-in fade-in duration-1000">
      <div className="flex items-center gap-4">
        <div className="h-[1px] w-8 bg-[#CE1126]" />
        <span className="font-heading font-black text-[10px] text-[#CE1126] uppercase tracking-[0.4em]">Editorial Lab / Narrative Strategy</span>
      </div>
      <CopywritingDashboard />
    </div>
  );
};

export default EditorialLab;
