import type { Course } from "@/types";

const MOCK_INSTRUCTOR_COURSES: Course[] = [
  {
    _id: "6adf51b565b2191156e7f38e",
    title: "Full Stack Web Development",
    description:
      "Master modern web development from frontend to backend and learn how to build complete, production-ready web applications from scratch.",
    category: "Development",
    level: "Intermediate",
    price: 0,
    thumbnail: "/images/course/course_cover_3.jpg",
    instructor: "6adf50ad65b2191156e7f388",
    instructorName: "John Doe",
    lectures: [
      {
        title: "Introduction",
        videoUrl:
          "https://videos.pexels.com/video-files/36328529/15406859_1280_720_25fps.mp4",
        duration: "10 mins",
        freePreview: false,
        _id: "6ae1d05878ccd75290de84ba",
      },
      {
        title: "Syllabus we cover",
        videoUrl:
          "https://videos.pexels.com/video-files/854053/854053-hd_1280_720_25fps.mp4",
        duration: "10 mins",
        freePreview: false,
        _id: "6ae1e9f356e7a9ee91a44722",
      },
    ],
    enrolledStudents: [
      "6adb1351fca76571a44319ea",
      "6adf50ad65b2191156e7f388",
      "6ae89151e23f6082385ef68e",
    ],
    createdAt: "2026-10-26T13:12:21.845Z",
    updatedAt: "2026-11-02T13:34:20.545Z",
  },
];

export default MOCK_INSTRUCTOR_COURSES;
