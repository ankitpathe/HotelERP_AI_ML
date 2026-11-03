import React from 'react';
import ReservationCalendarModule from './ReservationCalendarModule';

export { ReservationCalendarModule };
export default function BookingsModule(props) {
  return <ReservationCalendarModule {...props} />;
}
