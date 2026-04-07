import StudentClientPage from "./student-client-page";

type Props = {
  params: Promise<{ joinCode: string }>;
};

export default async function StudentPage({ params }: Props) {
  const { joinCode } = await params;

  return <StudentClientPage joinCode={joinCode} />;
}