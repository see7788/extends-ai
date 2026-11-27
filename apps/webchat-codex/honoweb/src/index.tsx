import 'antd/dist/reset.css';
import { App, Card, Layout, Typography } from 'antd';
import useStepsStore from './store.ts';

export default function WebchatCodexWeb() {
  const { index, data } = useStepsStore();

  return <App>
    <Layout style={{ minHeight: '100vh', padding: 24 }}>
      <Card title="WebChat Codex">
        <Typography.Paragraph>{index < 0 ? '尚未开始' : index >= data.length ? '流程已完成' : `当前步骤 ${index + 1} / ${data.length}`}</Typography.Paragraph>
        {data.map((step, stepIndex) => <Typography.Paragraph key={`${stepIndex}-${step}`} style={{ whiteSpace: 'pre-wrap', color: stepIndex > index ? '#bfbfbf' : undefined }}>{step}</Typography.Paragraph>)}
      </Card>
    </Layout>
  </App>;
}
