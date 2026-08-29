-- Fix duplicate attendance records
-- This removes duplicates keeping only the latest one per student+subject+date

DELETE a1 FROM attendance a1
INNER JOIN attendance a2
WHERE a1.id < a2.id
AND a1.student_id = a2.student_id
AND a1.subject_id = a2.subject_id
AND a1.attendance_date = a2.attendance_date;

-- Add unique constraint to prevent future duplicates
ALTER TABLE attendance
ADD UNIQUE INDEX unique_attendance (student_id, subject_id, attendance_date);
