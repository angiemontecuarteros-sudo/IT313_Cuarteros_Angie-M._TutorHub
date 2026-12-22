import { supabase } from '@/services/supabase';
import type { Booking } from '@/types/tutoring';

type BookingInput = {
  session_id: number;
  student_id: string;
  topic: string;
};

// Retrieve bookings using Supabase Row Level Security
export async function getBookings(): Promise<Booking[]> {
  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(
      'Unable to load your bookings. Please try again.'
    );
  }

  return data as Booking[];
}

// Create a new booking
export async function bookSession(
  input: BookingInput
): Promise<Booking> {
  const { data, error } = await supabase
    .from('bookings')
    .insert({
      session_id: input.session_id,
      student_id: input.student_id.trim(),
      topic: input.topic.trim(),
    })
    .select()
    .single();

  if (error) {
    if (error.code === '23505') {
      throw new Error(
        'You have already booked this session.'
      );
    }

    throw new Error(
      'Unable to book this session. Please try again.'
    );
  }

  return data as Booking;
}

// Cancel an existing booking
export async function cancelBooking(
  bookingId: number
): Promise<void> {
  const { error } = await supabase
    .from('bookings')
    .delete()
    .eq('id', bookingId)
    .select('id')
    .single();

  if (error) {
    throw new Error(
      'Unable to cancel your booking. Please try again.'
    );
  }
}

// Mark a booking as checked in
export async function checkInBooking(
  bookingId: number
): Promise<Booking> {
  const { data, error } = await supabase
    .from('bookings')
    .update({
      checked_in: true,
    })
    .eq('id', bookingId)
    .select()
    .single();

  if (error) {
    throw new Error(
      'Unable to complete check-in. Please try again.'
    );
  }

  return data as Booking;
}