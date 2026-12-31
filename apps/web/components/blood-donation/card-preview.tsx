"use client"

import { useEffect, useState } from "react"
import { Check, Copy, Download, Share2 } from "lucide-react"

import { makeCardPicture, type CardLook } from "@/lib/donor-card/draw"
import { CARD_HEIGHT, CARD_WIDTH } from "@/lib/donor-card/pen"
import type { DonorCardDetails } from "@/types/donor-card.type"
import { Button } from "@arogdisha/ui/components/ui/button"

const FILE_NAME = "ami-roktodata-arogdisha.jpg"
const REDRAW_MS = 120

type Picture = { readonly url: string; readonly file: File }

/** The card at full size with its two buttons. */
export function CardPreview({
  look,
  details,
  notReady,
}: {
  readonly look: CardLook
  readonly details: DonorCardDetails
  /** Why the card cannot be taken yet. */
  readonly notReady: string | null
}) {
  const [picture, setPicture] = useState<Picture | null>(null)
  const [failed, setFailed] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let old = false
    const timer = window.setTimeout(async () => {
      try {
        const blob = await makeCardPicture(look, details)
        if (old) return
        setFailed(false)
        setPicture({
          url: URL.createObjectURL(blob),
          file: new File([blob], FILE_NAME, { type: blob.type }),
        })
      } catch {
        if (!old) setFailed(true)
      }
    }, REDRAW_MS)
    return () => {
      old = true
      window.clearTimeout(timer)
    }
  }, [look, details])

  useEffect(() => {
    if (picture) return () => URL.revokeObjectURL(picture.url)
  }, [picture])

  function download() {
    if (!picture) return
    const link = document.createElement("a")
    link.href = picture.url
    link.download = FILE_NAME
    link.click()
    setNotice("কার্ডটি ডাউনলোড হয়েছে! এখন Facebook বা WhatsApp-এ শেয়ার করুন।")
    window.setTimeout(() => setNotice(null), 4000)
  }

  async function copyCaption() {
    const caption = `আমি রক্তদাতা (${details.group})। জরুরি প্রয়োজনে স্বেচ্ছায় রক্ত দিতে প্রস্তুত।\nনিজের ফ্রি রক্তদাতা কার্ড বানান ও ঠাকুরগাঁওয়ের রক্তদাতা খুঁজুন: https://arogdisha.app/blood-donation`
    try {
      await navigator.clipboard.writeText(caption)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 3000)
    } catch {
      setNotice("ক্যাপশন কপি করা যায়নি, নিজে লিখে নিতে পারেন।")
    }
  }

  /** Opens the phone's share sheet. A computer without one downloads. */
  async function share() {
    if (!picture) return
    const data = { files: [picture.file] }
    if (!navigator.canShare?.(data)) return download()
    try {
      await navigator.share(data)
    } catch {
      // Closing the share sheet also lands here, and needs no message.
    }
  }

  const blocked = !picture || notReady !== null
  return (
    <section aria-label="আপনার কার্ড" className="space-y-4">
      <div
        className="mx-auto max-w-sm overflow-hidden rounded-xl border border-border bg-muted lg:max-w-none"
        style={{ aspectRatio: `${CARD_WIDTH} / ${CARD_HEIGHT}` }}
      >
        {picture ? (
          // A plain image, so a phone can also save it with a long press.
          <img
            src={picture.url}
            width={CARD_WIDTH}
            height={CARD_HEIGHT}
            alt={`আমি রক্তদাতা কার্ড, গ্রুপ ${details.group}, ${details.name}`}
            className="h-auto w-full"
          />
        ) : null}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Button
          type="button"
          variant="action"
          size="lg"
          disabled={blocked}
          onClick={download}
          className="gap-2 text-base"
        >
          <Download className="size-5" aria-hidden="true" />
          ডাউনলোড
        </Button>
        <Button
          type="button"
          variant="outline"
          size="lg"
          disabled={blocked}
          onClick={share}
          className="gap-2 text-base"
        >
          <Share2 className="size-5" aria-hidden="true" />
          শেয়ার করুন
        </Button>
      </div>
      {notReady ? null : (
        <Button
          type="button"
          variant="ghost"
          size="default"
          onClick={copyCaption}
          className="w-full gap-2 text-sm text-primary"
        >
          {copied ? (
            <>
              <Check className="size-4 text-action" aria-hidden="true" />
              ক্যাপশন কপি হয়েছে!
            </>
          ) : (
            <>
              <Copy className="size-4" aria-hidden="true" />
              Facebook/WhatsApp-এর জন্য ক্যাপশন কপি করুন
            </>
          )}
        </Button>
      )}
      {notice ? (
        <p
          role="status"
          className="rounded-xl bg-accent px-3.5 py-2 text-center text-sm font-medium text-primary"
        >
          {notice}
        </p>
      ) : null}
      <p
        role={failed ? "alert" : undefined}
        className={
          failed ? "text-sm text-destructive" : "text-sm text-muted-foreground"
        }
      >
        {failed
          ? "কার্ড তৈরি করা যায়নি। পেজটি আবার খুলে চেষ্টা করুন।"
          : (notReady ??
            (details.photo ? "" : "ছবি দিলে নমুনার মতো কার্ডে আপনার ছবি বসবে। ") +
              "কার্ডটি Facebook পোস্টের মাপে (১০৮০×১৩৫০)। ডাউনলোড না হলে চেপে ধরে সেভ করুন।")}
      </p>
    </section>
  )
}
