export const HOME_PAGE_QUERY = `
query Page($slug: String!, $status: PublicationStatus!, $relationPage: Int!, $locale: I18NLocaleCode!) {
 pages(filters:{slug:{eq:$slug}},locale:$locale,status:$status,pagination:{limit:1}) {
 header { siteName logo { url alternativeText updatedAt } links { id label href } }
 documentId title locale localizations { locale }
 seo { metaTitle metaDescription metaImage { url alternativeText updatedAt } }

hero {
id
visible
eyebrow
title
highlightedText
highlightedTextSize
titleSize
description
buttonLabel
buttonHref
backgroundColor
textColor
image { url alternativeText updatedAt }
video { url alternativeText updatedAt }
}
footer { brand copyright tagline taglineEmphasis facebookUrl instagramUrl youtubeUrl }
 privateGallery {
  eyebrow title description accessCheckEyebrow accessCheckTitle emailLabel emailPlaceholder
  submitLabel checkingLabel accessDeniedMessage errorMessage emptyGalleryMessage
  backgroundColor backgroundMiddleColor backgroundEndColor textColor mutedTextColor accentColor
  surfaceColor surfaceTextColor borderColor buttonColor buttonTextColor
 }
 content { __typename
... on ComponentPagesContact {
id
visible
eyebrow
title
description
buttonLabel
contact { id
titleEmphasis
inquiryLabel
directContactIntro
namePlaceholder
emailPlaceholder
messagePlaceholder
note
successMessage
phone
studio
email }
backgroundColor
textColor
}
... on ComponentPagesFeaturedIn {
id
visible
eyebrow
title
description
backgroundColor
textColor
features_connection(pagination:{page:$relationPage,pageSize:100}) { nodes { documentId }  }
}
... on ComponentPagesFounder {
id
visible
eyebrow
title
description
quote
signature
signatureImage { url alternativeText width height hash updatedAt }
personName
personRole
image { url alternativeText updatedAt }
backgroundColor
textColor
}
... on ComponentPagesGallery {
id
visible
title
description
buttonLabel
buttonHref
galleryAccess { id
eyebrow
title
emphasis
description
requestLabel
requestHref
dismissLabel
privacyNote
callNote
callName
callPhone }
backgroundColor
textColor
galleryItems_connection(pagination:{page:$relationPage,pageSize:100}) { nodes { documentId }  }
}
... on ComponentPagesMarquee {
id
visible
backgroundColor
textColor
items { id
label }
}
... on ComponentPagesNews {
id
visible
eyebrow
title
description
quote
buttonLabel
buttonHref
backgroundColor
textColor
pressItems_connection(pagination:{page:$relationPage,pageSize:100}) { nodes { documentId }  }
}
... on ComponentPagesShowroom {
id
visible
eyebrow
title
description
image { url alternativeText updatedAt }
showroom { id
visitTitle
location
appointment
hours
visitTitleColor
visitTitleSize
locationColor
locationSize
appointmentColor
appointmentSize
hoursColor
hoursSize
detailsBackgroundColor
detailsBackgroundOpacity
statistics { id
value
label } }
buttonLabel
buttonHref
textMoveHorizontal
textMoveVertical
backgroundColor
textColor
}
... on ComponentPagesTestimonials {
id
visible
title
description
backgroundColor
textColor
comments_connection(pagination:{page:$relationPage,pageSize:100}) { nodes { documentId }  }
}
}
}
}`;

export const PRIVATE_GALLERY_PAGE_QUERY = `
query PrivateGalleryPage($slug: String!, $status: PublicationStatus!, $locale: I18NLocaleCode!) {
 pages(filters: { slug: { eq: $slug } }, locale: $locale, status: $status, pagination: { limit: 1 }) {
  title
  seo { metaTitle metaDescription metaImage { url alternativeText updatedAt } }
  privateGallery {
   eyebrow title description accessCheckEyebrow accessCheckTitle emailLabel emailPlaceholder
   submitLabel checkingLabel accessDeniedMessage errorMessage emptyGalleryMessage
   backgroundColor backgroundMiddleColor backgroundEndColor textColor mutedTextColor accentColor
   surfaceColor surfaceTextColor borderColor buttonColor buttonTextColor
  }
 }
}`;

export const HOME_CHROME_QUERY = `
query HomeChrome($slug: String!, $status: PublicationStatus!, $locale: I18NLocaleCode!) {
 pages(filters: { slug: { eq: $slug } }, locale: $locale, status: $status, pagination: { limit: 1 }) {
  header { siteName logo { url alternativeText updatedAt } links { id label href } }
  footer { brand copyright tagline taglineEmphasis facebookUrl instagramUrl youtubeUrl }
 }
}`;
