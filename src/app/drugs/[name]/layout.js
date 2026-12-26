export async function generateMetadata({ params }) {
  const { name } = await params;
  let title = name;
  try {
    title = decodeURIComponent(name);
  } catch {
    // 잘못 인코딩된 주소는 받은 그대로 표시한다.
  }
  return { title };
}

export default function Layout({ children }) {
  return children;
}
