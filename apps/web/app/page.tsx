import { HeartPulse } from "lucide-react"

import { getFacilityDirectory } from "@arogdisha/mock-api"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@arogdisha/ui/components/ui/card"

export default function HomePage() {
  const directory = getFacilityDirectory()

  return (
    <>
      <a
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:rounded-md focus:bg-background focus:px-4 focus:py-3 focus:text-foreground focus:ring-3 focus:ring-action"
        href="#main-content"
      >
        মূল কনটেন্টে যান
      </a>
      <main
        className="mx-auto flex min-h-screen max-w-3xl items-center px-6 py-12"
        id="main-content"
      >
        <Card className="w-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-primary">
              <HeartPulse aria-hidden="true" focusable="false" />
              <h1 className="text-2xl font-semibold" lang="en">
                Arogdisha Web
              </h1>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-start gap-4">
            <p className="text-foreground">
              <span lang="en">Phase 04B foundation is running.</span> অ্যাপের
              পৃষ্ঠা-নির্মাণ Phase 05-এ শুরু হবে।
            </p>
            <p className="text-muted-foreground">
              মক API নমুনা (বাস্তব তথ্য নয়): {directory.items.length}টি রেকর্ড।
            </p>
            <p className="font-medium text-primary" lang="en">
              Foundation ready
            </p>
          </CardContent>
        </Card>
      </main>
    </>
  )
}
