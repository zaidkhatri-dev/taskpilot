import { use } from "react";
import { WorkspaceSettings } from "@/components/workspace/WorkspaceSettings";

interface SettingsPageProps {
  params: Promise<{ workspaceId: string }>;
}

const RoutePage = ({ params }: SettingsPageProps) => {
  const { workspaceId } = use(params);

  return (
    <div className="flex flex-1 flex-col items-center px-4 pt-8 pb-10">
      <WorkspaceSettings workspaceId={workspaceId} />
    </div>
  );
};

export default RoutePage;
