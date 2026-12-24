import { EditWorkplace } from './EditWorkplace';

const WorkplacePage = async ({ params }: PageProps<'/my/workplaces/[id]'>) => <EditWorkplace id={(await params).id} />;
export default WorkplacePage;
