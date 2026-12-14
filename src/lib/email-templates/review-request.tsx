import { Text } from "@react-email/components";
import type { TemplateEntry } from "./registry";
import { ButtonLink, OrderLayout, text, type OrderMailData } from "./order-shared";

type ReviewData = OrderMailData & { reviewUrl?: string; productName?: string };

function subject(data: Record<string, any>) {
  return data["productName"] ? `Hoe bevalt je ${data["productName"]}?` : "Hoe bevalt je nieuwe e-crosser?";
}

const ReviewRequest = (data: ReviewData) => {
  const first = (data.customerName ?? "").trim().split(/\s+/)[0];
  return (
    <OrderLayout preview={subject(data)} title="Hoe bevalt hij?" company={data.company}>
      <Text style={text}>{first ? `Hallo ${first},` : "Hallo,"}</Text>
      <Text style={text}>
        Je rijdt inmiddels een tijdje op je {data.productName ?? "nieuwe e-crosser"}. We zijn benieuwd hoe het bevalt. Wil je in een paar zinnen op Google vertellen hoe je aankoop bij EWaves ging? Andere rijders hebben daar veel aan, en wij ook.
      </Text>
      {data.reviewUrl ? <ButtonLink href={data.reviewUrl}>Schrijf een review op Google</ButtonLink> : null}
      <Text style={text}>Is er iets niet zoals het hoort? Laat het ons dan eerst weten, dan lossen we het op.</Text>
    </OrderLayout>
  );
};

export const template = {
  component: ReviewRequest,
  subject,
  displayName: "Reviewverzoek klant",
  previewData: { customerName: "Jan Jansen", productName: "Talaria Sting MX5", reviewUrl: "https://maps.app.goo.gl/T9GL78ig2EojF2nv7" },
} satisfies TemplateEntry;
