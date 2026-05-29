import React, { useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import Draggable from 'react-draggable';

const FloatingAddLeadButton: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const hiddenPaths = [
    '/services',
    '/services/lead-entry',
    '/services/apply/:id',
    '/services/eligibility-check/:id',
    '/lead/listing',
    '/services/lead-entry/',
  ];

  const dragRef = useRef(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  // Optional: Hide button on add-lead page
  if (hiddenPaths.includes(location.pathname)) return null;

  const handleStart = () => {
    dragRef.current = false;
    setIsDragging(true);
  };

  const handleDrag = () => {
    dragRef.current = true;
  };

 const handleStop = (_e: any, data: any) => {
  const dx = Math.abs(data.x - position.x);
  const dy = Math.abs(data.y - position.y);

  // A very small drag is treated as a tap
  const isTap = dx < 5 && dy < 5;

  dragRef.current = !isTap;
  setPosition({ x: data.x, y: data.y });
  setIsDragging(false);

  if (isTap) {
    navigate('/services');
  }
};

  // const handleClick = () => {
  //   if (!dragRef.current) {
  //     navigate('/services');
  //   }
  // };
  

  return (
   <Draggable
  onStart={handleStart}
  onDrag={handleDrag}
  onStop={handleStop}
  position={position}
  bounds="parent"
>
  <button
    className={`fixed z-50 flex items-center gap-2 px-4 py-3 rounded-full text-white shadow-lg transition-all
      ${isDragging ? 'cursor-grabbing' : 'cursor-pointer'}
    `}
    style={{ backgroundColor: '#1c2434', bottom: '18px', right: '18px' }}
  >
    <Plus size={18} />
    <span className="text-sm font-medium">Add Lead</span>
  </button>
</Draggable>
  );
};

export default FloatingAddLeadButton;
