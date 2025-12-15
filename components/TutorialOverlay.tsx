import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { Button } from './Button';
import { X, ArrowRight, HelpCircle } from 'lucide-react';

export interface TutorialStep {
  targetId?: string; // ID of the element to highlight. If null, centers on screen.
  title: string;
  content: string;
  position?: 'top' | 'bottom' | 'left' | 'right' | 'center';
}

interface TutorialOverlayProps {
  isOpen: boolean;
  steps: TutorialStep[];
  onClose: () => void;
  onComplete: () => void;
}

export const TutorialOverlay: React.FC<TutorialOverlayProps> = ({ isOpen, steps, onClose, onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });
  const cardRef = useRef<HTMLDivElement>(null);

  // Reset step when opening
  useEffect(() => {
    if (isOpen) {
      setCurrentStep(0);
    }
  }, [isOpen]);

  // Track window size
  useEffect(() => {
    const handleResize = () => {
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Calculate target position and scroll into view
  useLayoutEffect(() => {
    if (!isOpen) return;

    const step = steps[currentStep];
    
    const updatePosition = () => {
        if (step.targetId) {
            const element = document.getElementById(step.targetId);
            if (element) {
                // Scroll behavior: 'center' is usually good
                element.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
                setTimeout(() => {
                    if (element) setTargetRect(element.getBoundingClientRect());
                }, 150); // Slight delay for scroll to finish
                return;
            }
        }
        setTargetRect(null); // Fallback to center mode
    };

    updatePosition();
    window.addEventListener('scroll', updatePosition, true);
    return () => window.removeEventListener('scroll', updatePosition, true);
  }, [currentStep, isOpen, steps, windowSize]);

  if (!isOpen) return null;

  const step = steps[currentStep];
  const isLastStep = currentStep === steps.length - 1;

  const handleNext = () => {
    if (isLastStep) {
      onComplete();
    } else {
      setCurrentStep(prev => prev + 1);
    }
  };

  const getPopoverStyle = (): React.CSSProperties => {
    // Default Center Style (No target or fallback)
    const centerStyle: React.CSSProperties = {
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '90%',
        maxWidth: '400px',
        maxHeight: '80vh', // Prevent overflow
        zIndex: 101, 
        margin: 0
    };

    if (!targetRect || !step.targetId) {
        return centerStyle;
    }

    const gap = 20;
    const padding = 20; // Screen edge padding
    const viewportW = window.innerWidth;
    const viewportH = window.innerHeight;
    const cardW = Math.min(350, viewportW - 32); 
    
    // Estimate card height more generously to prevent clipping
    const ESTIMATED_H = 320; 

    // Heuristic: If target is huge (e.g. > 70% screen height), force center to avoid awkward positioning
    if (targetRect.height > viewportH * 0.7) {
        return centerStyle;
    }

    // Decide Position
    let pos = step.position || 'bottom';
    
    // Smart Flip Logic
    // Check if preferred position fits
    let fitsTop = targetRect.top - ESTIMATED_H > 0;
    let fitsBottom = targetRect.bottom + ESTIMATED_H < viewportH;

    if (pos === 'top' && !fitsTop) {
        // If top doesn't fit, try bottom
        pos = fitsBottom ? 'bottom' : 'center';
    } else if (pos === 'bottom' && !fitsBottom) {
        // If bottom doesn't fit, try top
        pos = fitsTop ? 'top' : 'center';
    }

    // If "center" was decided by flip logic above (neither fits), return center style
    if (pos === 'center') return centerStyle;

    // Calculate Coordinates
    let top = 0;
    let left = 0;
    let transform = '';

    const targetCenterX = targetRect.left + targetRect.width / 2;
    const targetCenterY = targetRect.top + targetRect.height / 2;

    switch (pos) {
        case 'top':
            top = targetRect.top - gap; 
            left = targetCenterX;
            transform = 'translate(-50%, -100%)';
            break;
        case 'bottom':
            top = targetRect.bottom + gap;
            left = targetCenterX;
            transform = 'translate(-50%, 0)';
            break;
        case 'left':
            top = targetCenterY;
            left = targetRect.left - gap;
            transform = 'translate(-100%, -50%)';
            break;
        case 'right':
            top = targetCenterY;
            left = targetRect.right + gap;
            transform = 'translate(0, -50%)';
            break;
        default: 
            return centerStyle;
    }

    // Horizontal Clamping
    // Ensure card doesn't go off screen left/right
    // Calculation: assuming translate(-50%) means `left` is the visual center of card
    const halfCard = cardW / 2;
    if (left - halfCard < padding) {
        left = padding + halfCard;
    } else if (left + halfCard > viewportW - padding) {
        left = viewportW - padding - halfCard;
    }

    // Vertical Clamping (Safety net for left/right positions)
    if (pos === 'left' || pos === 'right') {
        const halfCardH = ESTIMATED_H / 2;
        if (top - halfCardH < padding) top = padding + halfCardH;
        else if (top + halfCardH > viewportH - padding) top = viewportH - padding - halfCardH;
    }

    return {
        position: 'fixed',
        top: `${top}px`,
        left: `${left}px`,
        transform: transform,
        width: `${cardW}px`,
        maxHeight: '70vh', // Ensure we can always reach buttons on small screens
        zIndex: 101,
        margin: 0,
        // Ensure overflow works if content is long
        display: 'flex',
        flexDirection: 'column'
    };
  };

  return (
    <div className="fixed inset-0 z-[9999] pointer-events-none">
        
        {/* Spotlight Canvas (Fixed background) */}
        <div className="fixed inset-0">
            {targetRect ? (
                <>
                    <div className="absolute bg-black/60 transition-all duration-300 ease-out" style={{ top: 0, left: 0, right: 0, height: targetRect.top }} />
                    <div className="absolute bg-black/60 transition-all duration-300 ease-out" style={{ top: targetRect.bottom, left: 0, right: 0, bottom: 0 }} />
                    <div className="absolute bg-black/60 transition-all duration-300 ease-out" style={{ top: targetRect.top, left: 0, width: targetRect.left, height: targetRect.height }} />
                    <div className="absolute bg-black/60 transition-all duration-300 ease-out" style={{ top: targetRect.top, left: targetRect.right, right: 0, height: targetRect.height }} />
                    
                    {/* Highlight Border */}
                    <div 
                        className="absolute border-4 border-white rounded-xl shadow-[0_0_30px_rgba(255,255,255,0.3)] transition-all duration-300 ease-out animate-pulse"
                        style={{
                            top: targetRect.top - 4,
                            left: targetRect.left - 4,
                            width: targetRect.width + 8,
                            height: targetRect.height + 8,
                        }}
                    />
                </>
            ) : (
                <div className="absolute inset-0 bg-black/0 transition-all duration-300" />
            )}
        </div>

        {/* The Tutorial Card */}
        <div 
            ref={cardRef}
            className="bg-neutral-900 text-white p-6 rounded-3xl shadow-2xl transition-all duration-300 ease-out border border-neutral-700 pointer-events-auto"
            style={getPopoverStyle()}
        >
            <div className="flex items-start justify-between mb-3 shrink-0">
                <div className="flex items-center gap-2">
                    <div className="bg-white/10 p-2 rounded-full text-white shrink-0">
                        <HelpCircle size={20} />
                    </div>
                    <h3 className="font-black text-lg leading-tight">{step.title}</h3>
                </div>
                <button 
                    onClick={onClose}
                    className="text-neutral-500 hover:text-white transition-colors p-1"
                >
                    <X size={20} />
                </button>
            </div>
            
            <div className="overflow-y-auto custom-scrollbar pr-1 mb-4">
                <p className="text-neutral-300 font-medium text-sm leading-relaxed">
                    {step.content}
                </p>
            </div>

            <div className="flex justify-between items-center mt-auto pt-2 shrink-0 border-t border-neutral-800">
                <div className="flex gap-1.5">
                    {steps.map((_, idx) => (
                        <div 
                            key={idx} 
                            className={`w-2 h-2 rounded-full transition-all duration-300 ${idx === currentStep ? 'bg-white w-4' : 'bg-neutral-700'}`}
                        />
                    ))}
                </div>
                <Button onClick={handleNext} className="py-2 px-5 text-sm h-10 shadow-lg bg-white text-black hover:bg-neutral-200 border-none">
                    {isLastStep ? '開始體驗 ✨' : '下一步'} {isLastStep ? null : <ArrowRight size={16} />}
                </Button>
            </div>
        </div>
    </div>
  );
};