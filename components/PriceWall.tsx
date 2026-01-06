
import React, { useState } from 'react';
import { Barcode, renderContrastedTitle } from './EditorialUtils';
import { initiatePayPalCheckout } from '../services/monetizationService';

interface PriceWallProps {
  price: string;
  label: string;
  nodeId: string;
  onUnlock: () => void;
}

const PriceWall: React.FC<PriceWallProps> = ({ price, label, nodeId, onUnlock }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePayment = async () => {
    setIsProcessing(true);
    setError(null);
    try {
      // In a real environment, approvalUrl would redirect user to PayPal
      // For this implementation, we simulate the Edge Function handshake
      const session = await initiatePayPalCheckout(nodeId, price);
      
      // Open PayPal in a new window
      window.open(session.approvalUrl, '_blank');
      
      // Poll for success or wait for webhook (here we provide a manual "I paid" check)
      // In production, your Edge Function would update the 'user_unlocks' table via webhook
      alert("Redirecting to PayPal Secure Tunnel. Once authorized, your intelligence node will decrypt.");
      
      // For the sake of this UX, we let the user trigger the unlock if they return
      // but in production, you'd verify the transaction on the backend.
      onUnlock(); 
    } catch (err: any) {
      console.error(err);
      setError("Payment Gateway Connection Error. Verify Vault API Keys.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center p-8 bg-black/60 backdrop-blur-2xl heritage-grain overflow-hidden border border-white/5 shadow-2xl">
      <div className="scan-line opacity-20" />
      <div className="max-w-xl w-full bg-black border border-white/10 p-12 lg:p-16 relative shadow-2xl text-center space-y-12 animate-in zoom-in-95 duration-500">
        <div className="absolute top-0 right-0 w-16 h-16 bg-[#D4AF37]" style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 0)' }} />
        
        <div className="space-y-4">
          <div className="flex items-center justify-center gap-4">
            <div className="h-[1px] w-8 bg-[#CE1126]" />
            <span className="font-heading font-black text-[10px] text-[#CE1126] uppercase tracking-[0.5em] italic">Intelligence Locked</span>
            <div className="h-[1px] w-8 bg-[#CE1126]" />
          </div>
          <h2 className="text-4xl lg:text-5xl font-serif font-black italic tracking-tighter text-white leading-none">
            {renderContrastedTitle("Secure " + label)}
          </h2>
          <p className="font-heading font-light text-lg text-white/40 leading-relaxed max-w-sm mx-auto italic">
            This operational module requires a forensic access token to decrypt and grounding data for your project.
          </p>
        </div>

        <div className="py-12 border-y border-white/5 space-y-4">
          <span className="font-mono text-[9px] text-[#D4AF37] uppercase tracking-widest">Access Fee / Payload Price</span>
          <div className="flex items-baseline justify-center gap-2">
            <span className="text-7xl font-black tracking-tighter text-white">{price}</span>
            <span className="font-serif italic text-xl text-white/20">USD</span>
          </div>
        </div>

        <div className="space-y-6">
          {error && <p className="text-[#CE1126] font-mono text-[10px] uppercase tracking-widest animate-pulse">{error}</p>}
          <button 
            onClick={handlePayment}
            disabled={isProcessing}
            className="w-full py-6 bg-white text-black font-heading font-black text-sm uppercase tracking-[0.2em] hover:bg-[#D4AF37] transition-all shadow-xl disabled:opacity-50"
          >
            {isProcessing ? 'Synchronizing Gateway...' : 'Initialize PayPal Tunnel →'}
          </button>
          <div className="flex justify-between items-center opacity-30 px-2">
             <Barcode className="h-4" />
             <span className="font-mono text-[8px] uppercase tracking-widest">Authorized Sync Only</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PriceWall;
