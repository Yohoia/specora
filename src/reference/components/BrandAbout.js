'use client';
import AboutPage from './AboutPage';
import { useReferenceItems } from './ReferenceRuntime';
export default function BrandAbout() {
  return <AboutPage posterItems={useReferenceItems()} />;
}
