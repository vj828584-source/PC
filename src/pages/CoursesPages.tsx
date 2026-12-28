import React, { useEffect, useMemo, useState } from 'react';
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { ArrowLeft, Award, BookOpen, CheckCircle2, Circle, Video } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import type { CourseItem, EnrollmentItem, PageRoute } from '../lib/types';
import { ArtCanvas } from '../components/ArtCanvas';
import { COURSE_CATEGORIES, COURSE_LESSONS_TEMPLATE } from '../data/showcaseCatalog';
import { CAVE_IMAGES } from '../data/imageLibrary';
import { CaveDivider, CaveStarMark } from '../components/CaveGraphics';
import { clampStr, formatMoney } from '../lib/validation';

export const CoursesPage: React.FC<{
  courses: CourseItem[];
  navigate: (next: PageRoute) => void;
}> = ({ courses, navigate }) => {
  const [category, setCategory] = useState('All');

  const filtered = useMemo(() => {
    return courses.filter((c) => category === 'All' || c.category === category);
  }, [courses, category]);

  return (
    <div className="bg-[#F6F0E5] text-[#19191B]">
      <section className="relative bg-[#19191B] text-[#F6F0E5] overflow-hidden">
        <img
          src={CAVE_IMAGES.atelierInterior}
          alt="Sunlit architectural art academy interior with oak drawing tables"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#19191B] via-[#465BEA]/65 to-[#19191B]/60" />
        <div className="relative max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 pt-16 pb-20 lg:pt-24 lg:pb-28">
          <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-[#D5F16A] mb-4">
            <CaveStarMark color="#D5F16A" size={14} />
            <span>Online Art School</span>
          </div>
          <h1 className="font-cave text-[clamp(2.8rem,6vw,5rem)] font-extrabold leading-[0.94] tracking-[-0.03em] text-[#F6F0E5] mb-4 uppercase">
            Online <span className="font-atelier italic font-normal normal-case text-[#D5F16A]">Courses</span>
          </h1>
          <p className="text-sm sm:text-base text-[#F6F0E5]/80 max-w-xl leading-relaxed">
            Structured learning paths from first sketchbook lines to gallery-ready impasto
            paintings, complete with progress tracking and completion certificates. Sample INR (₹)
            fees are editable placeholders.
          </p>
        </div>
        <CaveDivider variant="wave" bottomColor="#F6F0E5" className="-mb-px" />
      </section>
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 py-14">

      <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-10 border-b border-[#D8CBB6]">
        {COURSE_CATEGORIES.slice(0, 8).map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
              category === cat ? 'bg-[#19191B] text-[#F6F0E5]' : 'text-[#555049] hover:bg-[#ECE3D3]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filtered.map((course) => (
          <div key={course.id} className="border border-[#D8CBB6] bg-[#F6F0E5] flex flex-col justify-between">
            <div>
              <ArtCanvas
                motif={course.artMotif || 'charcoal-study'}
                palette={course.palette || 'charcoal'}
                imageUrl={course.imageUrl}
                alt={course.title}
                aspectClass="aspect-[4/3]"
              />
              <div className="p-6">
                <p className="text-xs text-[#555049] mb-2">
                  {course.category} · {course.difficulty} · {course.lessonsCount} lessons
                </p>
                <h2 className="font-atelier text-2xl font-medium text-[#19191B] mb-2">
                  {course.title}
                </h2>
                <p className="text-xs text-[#555049] mb-3">
                  Instructor: {course.instructorName} · {course.durationLabel}
                </p>
                <p className="text-sm text-[#555049] leading-relaxed line-clamp-3">
                  {course.description}
                </p>
              </div>
            </div>
            <div className="px-6 pb-6 pt-3 border-t border-[#D8CBB6] flex items-center justify-between">
              <span className="font-mono text-sm tabular-nums text-[#19191B]">
                {formatMoney(course.price, course.currency)}
              </span>
              <button
                onClick={() => navigate({ page: 'course-detail', id: course.id })}
                className="px-4 py-2 bg-[#19191B] text-[#F6F0E5] text-xs font-semibold hover:bg-[#2D2622] cursor-pointer"
              >
                Open Course
              </button>
            </div>
          </div>
        ))}
      </div>
      </div>
    </div>
  );
};

export const CourseDetailPage: React.FC<{
  id: string;
  courses: CourseItem[];
  navigate: (next: PageRoute) => void;
}> = ({ id, courses, navigate }) => {
  const { user, signInWithGoogle } = useAuth();
  const course = courses.find((c) => c.id === id);
  const [enrollment, setEnrollment] = useState<EnrollmentItem | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user || !course) return;
    const load = async () => {
      try {
        const snap = await getDocs(
          query(
            collection(db, 'enrollments'),
            where('userId', '==', user.uid),
            where('courseId', '==', course.id),
            limit(1)
          )
        );
        if (!snap.empty) {
          setEnrollment({ ...(snap.docs[0].data() as Omit<EnrollmentItem, 'id'>), id: snap.docs[0].id });
        }
      } catch (err) {
        console.warn('Enrollment check:', err);
      }
    };
    load();
  }, [user, course]);

  if (!course) {
    return (
      <div className="max-w-[960px] mx-auto px-5 py-20 text-center">
        <h1 className="font-atelier text-3xl text-[#19191B] mb-3">Course Not Found</h1>
        <button onClick={() => navigate({ page: 'courses' })} className="text-sm font-semibold text-[#465BEA] underline cursor-pointer">
          Back to Courses
        </button>
      </div>
    );
  }

  const handleEnroll = async () => {
    if (!user) {
      await signInWithGoogle();
      return;
    }
    setBusy(true);
    const enrollId = `enr-${user.uid.slice(0, 8)}-${course.id}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 120);
    try {
      await setDoc(doc(db, 'enrollments', enrollId), {
        userId: user.uid,
        courseId: course.id,
        courseTitle: clampStr(course.title, 140),
        completedLessons: [],
        progressPercent: 0,
        certificateIssued: false,
        status: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setEnrollment({
        id: enrollId,
        userId: user.uid,
        courseId: course.id,
        courseTitle: course.title,
        completedLessons: [],
        progressPercent: 0,
        certificateIssued: false,
        status: 'active',
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `enrollments/${enrollId}`);
    } finally {
      setBusy(false);
    }
  };

  const toggleLesson = async (lessonId: string) => {
    if (!enrollment || !user) return;
    const exists = enrollment.completedLessons.includes(lessonId);
    const nextLessons = exists
      ? enrollment.completedLessons.filter((l) => l !== lessonId)
      : [...enrollment.completedLessons, lessonId];
    const progressPercent = Math.round((nextLessons.length / COURSE_LESSONS_TEMPLATE.length) * 100);
    const done = progressPercent === 100;

    try {
      await updateDoc(doc(db, 'enrollments', enrollment.id), {
        completedLessons: nextLessons,
        progressPercent,
        certificateIssued: done,
        status: done ? 'completed' : 'active',
        updatedAt: serverTimestamp(),
      });
      setEnrollment({
        ...enrollment,
        completedLessons: nextLessons,
        progressPercent,
        certificateIssued: done,
        status: done ? 'completed' : 'active',
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `enrollments/${enrollment.id}`);
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-14">
      <button
        onClick={() => navigate({ page: 'courses' })}
        className="text-xs font-semibold text-[#555049] hover:text-[#19191B] inline-flex items-center gap-1.5 mb-8 cursor-pointer"
      >
        <ArrowLeft size={14} />
        Back to Online Courses
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-7 space-y-8">
          <ArtCanvas
            motif={course.artMotif || 'charcoal-study'}
            palette={course.palette || 'charcoal'}
            imageUrl={course.imageUrl}
            alt={course.title}
            aspectClass="aspect-[16/9]"
            showFrame
          />
          <div>
            <p className="text-xs text-[#555049] mb-2">
              {course.category} · {course.difficulty} · {course.durationLabel}
            </p>
            <h1 className="font-atelier text-3xl sm:text-5xl font-medium text-[#19191B] mb-3">
              {course.title}
            </h1>
            <p className="text-sm text-[#555049] mb-5">Taught by {course.instructorName}</p>
            <p className="text-base text-[#19191B] leading-relaxed">{course.description}</p>
          </div>

          {course.outcomes && course.outcomes.length > 0 && (
            <div className="border-t border-[#D8CBB6] pt-6">
              <h2 className="font-atelier text-2xl text-[#19191B] mb-4">Learning Outcomes</h2>
              <ul className="space-y-2.5 text-sm text-[#555049]">
                {course.outcomes.map((out) => (
                  <li key={out} className="flex items-start gap-2.5">
                    <CheckCircle2 size={16} className="text-[#465BEA] mt-0.5 shrink-0" />
                    <span>{out}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Curriculum */}
          <div className="border-t border-[#D8CBB6] pt-6">
            <h2 className="font-atelier text-2xl text-[#19191B] mb-4">Curriculum &amp; Progress</h2>
            <div className="divide-y divide-[#D8CBB6] border border-[#D8CBB6] bg-[#F6F0E5]">
              {COURSE_LESSONS_TEMPLATE.map((lesson) => {
                const completed = enrollment?.completedLessons.includes(lesson.id) ?? false;
                return (
                  <div key={lesson.id} className="px-5 py-4 flex items-center justify-between gap-4">
                    <button
                      type="button"
                      disabled={!enrollment}
                      onClick={() => toggleLesson(lesson.id)}
                      className="flex items-center gap-3 text-left text-sm text-[#19191B] disabled:opacity-70 cursor-pointer disabled:cursor-default"
                    >
                      {completed ? (
                        <CheckCircle2 size={18} className="text-[#465BEA] shrink-0" />
                      ) : (
                        <Circle size={18} className="text-[#A8A29E] shrink-0" />
                      )}
                      <span className={completed ? 'line-through text-[#555049]' : ''}>{lesson.title}</span>
                    </button>
                    <span className="text-xs font-mono text-[#555049] tabular-nums shrink-0">
                      {lesson.duration}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 lg:sticky lg:top-24 bg-[#ECE3D3] border border-[#D8CBB6] p-7 space-y-5">
          <div className="flex items-baseline justify-between pb-4 border-b border-[#D8CBB6]">
            <span className="font-atelier text-3xl text-[#19191B] tabular-nums">
              {formatMoney(course.price, course.currency)}
            </span>
            <span className="text-xs text-[#555049]">{course.lessonsCount} lessons</span>
          </div>

          {enrollment ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs font-semibold text-[#19191B]">
                <span className="flex items-center gap-1.5"><BookOpen size={14} /> Enrolled</span>
                <span className="font-mono tabular-nums">{enrollment.progressPercent}% Complete</span>
              </div>
              <div className="w-full h-2 bg-[#D8CBB6] overflow-hidden">
                <div
                  className="h-full bg-[#465BEA] transition-transform duration-300 origin-left"
                  style={{ transform: `scaleX(${enrollment.progressPercent / 100})` }}
                />
              </div>
              <p className="text-xs text-[#555049]">
                Click lessons in the curriculum to track completion. Reaching 100% unlocks your completion certificate inside your Student Dashboard.
              </p>
              {enrollment.certificateIssued && (
                <div className="p-4 bg-[#EFE8DA] border border-[#C9AE7D] text-xs text-[#19191B] flex items-start gap-2.5">
                  <Award size={18} className="text-[#B45309] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Certificate Earned</p>
                    <p className="text-[#555049] mt-0.5">
                      Painting Cave certifies {user?.displayName || 'Learner'} completed {course.title}.
                    </p>
                  </div>
                </div>
              )}
              <button
                onClick={() => navigate({ page: 'dashboard', tab: 'courses' })}
                className="w-full py-2.5 border border-[#19191B] text-xs font-semibold cursor-pointer"
              >
                Open Student Dashboard
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <button
                onClick={handleEnroll}
                disabled={busy}
                className="w-full py-3.5 bg-[#19191B] text-[#F6F0E5] text-sm font-semibold hover:bg-[#2D2622] cursor-pointer disabled:opacity-60"
              >
                {busy ? 'Enrolling...' : user ? 'Enrol Now & Track Progress' : 'Sign In with Google to Enrol'}
              </button>
              <div className="flex items-start gap-2.5 text-xs text-[#555049] pt-3 border-t border-[#D8CBB6]">
                <Video size={15} className="shrink-0 mt-0.5 text-[#465BEA]" />
                <p>
                  Live classes use an integration-ready Google Meet / Zoom workflow. Live video rooms activate once meeting credentials are connected.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
