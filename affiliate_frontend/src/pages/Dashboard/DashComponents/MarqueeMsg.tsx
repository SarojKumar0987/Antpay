import React, { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../../store/storeRout';
import {
  clearMarqueeList,
  getMarqueeList,
} from '../../../store/slices/Admin/MarqueeApis/getAllMarquee';

const MarqueeMsg: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { marquees } = useSelector((state: RootState) => state.getAllMarquee);

  useEffect(() => {
    dispatch(getMarqueeList());
    return () => {
      dispatch(clearMarqueeList());
    };
  }, [dispatch]);

  const latestId = useMemo(() => {
    if (!marquees || marquees.length === 0) return null;
    const sorted = [...marquees].sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );
    return sorted[0]?.id || null;
  }, [marquees]);

  if (!marquees || marquees.length === 0) return null;

  return (
    <div className="overflow-hidden py-2 bg-transparent group">
      <div className="animate-marquee whitespace-nowrap font-medium flex gap-10 group-hover:[animation-play-state:paused]">
        {marquees.map((item, idx) => (
          <span key={idx} className="flex items-center gap-2 text-red-600">
            {item.id === latestId && (
              <span className="text-xs bg-yellow-400 text-black px-2 py-0.5 rounded-full animate-pulse">
                NEW
              </span>
            )}
            {item.message ? (
              <span className="bg-slate-300 pl-2 pr-2 rounded-md">{item.message}</span>
            ) : (
              <span className="text-gray-500">** No Updates **</span>
            )}
          </span>
        ))}
      </div>
    </div>
  );
};

export default MarqueeMsg;
