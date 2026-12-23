import type { Schema, Struct } from '@strapi/strapi';

export interface ContactDetails extends Struct.ComponentSchema {
  collectionName: 'components_contact_details';
  info: {
    displayName: 'details';
  };
  attributes: {
    directContactIntro: Schema.Attribute.String &
      Schema.Attribute.DefaultTo<'Speak directly with Drew, the artist.'>;
    email: Schema.Attribute.String;
    emailPlaceholder: Schema.Attribute.String;
    inquiryLabel: Schema.Attribute.String;
    messagePlaceholder: Schema.Attribute.Text;
    namePlaceholder: Schema.Attribute.String;
    note: Schema.Attribute.Text;
    phone: Schema.Attribute.String;
    studio: Schema.Attribute.String;
    successMessage: Schema.Attribute.Text;
    titleEmphasis: Schema.Attribute.String;
  };
}

export interface FooterDetails extends Struct.ComponentSchema {
  collectionName: 'components_footer_details';
  info: {
    displayName: 'details';
  };
  attributes: {
    brand: Schema.Attribute.Text;
    copyright: Schema.Attribute.Text;
    facebookUrl: Schema.Attribute.String;
    instagramUrl: Schema.Attribute.String;
    tagline: Schema.Attribute.Text;
    taglineEmphasis: Schema.Attribute.Text;
    youtubeUrl: Schema.Attribute.String;
  };
}

export interface GalleryAccess extends Struct.ComponentSchema {
  collectionName: 'components_gallery_access';
  info: {
    displayName: 'Gallery Access Dialog';
  };
  attributes: {
    callName: Schema.Attribute.String;
    callNote: Schema.Attribute.Text;
    callPhone: Schema.Attribute.String;
    description: Schema.Attribute.Text;
    dismissLabel: Schema.Attribute.String;
    emphasis: Schema.Attribute.String;
    eyebrow: Schema.Attribute.String;
    privacyNote: Schema.Attribute.Text;
    requestHref: Schema.Attribute.String;
    requestLabel: Schema.Attribute.String;
    title: Schema.Attribute.String;
  };
}

export interface MarqueeItem extends Struct.ComponentSchema {
  collectionName: 'components_marquee_items';
  info: {
    displayName: 'Marquee Item';
  };
  attributes: {
    label: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface NavigationLink extends Struct.ComponentSchema {
  collectionName: 'components_navigation_links';
  info: {
    displayName: 'Menu link';
  };
  attributes: {
    href: Schema.Attribute.String & Schema.Attribute.Required;
    label: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface PagesContact extends Struct.ComponentSchema {
  collectionName: 'components_pages_contact';
  info: {
    displayName: 'Contact';
  };
  attributes: {
    backgroundColor: Schema.Attribute.String;
    buttonLabel: Schema.Attribute.String;
    contact: Schema.Attribute.Component<'contact.details', false>;
    description: Schema.Attribute.Text;
    eyebrow: Schema.Attribute.String;
    textColor: Schema.Attribute.String;
    title: Schema.Attribute.String;
    visible: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>;
  };
}

export interface PagesFeaturedIn extends Struct.ComponentSchema {
  collectionName: 'components_pages_featured_in';
  info: {
    displayName: 'Featured In';
  };
  attributes: {
    backgroundColor: Schema.Attribute.String;
    description: Schema.Attribute.Text;
    eyebrow: Schema.Attribute.String;
    features: Schema.Attribute.Relation<'oneToMany', 'api::feature.feature'>;
    textColor: Schema.Attribute.String;
    title: Schema.Attribute.String;
    visible: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>;
  };
}

export interface PagesFounder extends Struct.ComponentSchema {
  collectionName: 'components_pages_founder';
  info: {
    displayName: 'Founder';
  };
  attributes: {
    backgroundColor: Schema.Attribute.String;
    description: Schema.Attribute.Text;
    eyebrow: Schema.Attribute.String;
    image: Schema.Attribute.Media<'images'>;
    personName: Schema.Attribute.String;
    personRole: Schema.Attribute.String;
    quote: Schema.Attribute.Text;
    signature: Schema.Attribute.String;
    signatureImage: Schema.Attribute.Media<'images'>;
    textColor: Schema.Attribute.String;
    title: Schema.Attribute.String;
    visible: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>;
  };
}

export interface PagesGallery extends Struct.ComponentSchema {
  collectionName: 'components_pages_gallery';
  info: {
    displayName: 'Gallery';
  };
  attributes: {
    backgroundColor: Schema.Attribute.String;
    buttonHref: Schema.Attribute.String;
    buttonLabel: Schema.Attribute.String;
    description: Schema.Attribute.Text;
    galleryAccess: Schema.Attribute.Component<'gallery.access', false>;
    galleryItems: Schema.Attribute.Relation<
      'oneToMany',
      'api::gallery-item.gallery-item'
    >;
    textColor: Schema.Attribute.String;
    title: Schema.Attribute.String;
    visible: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>;
  };
}

export interface PagesHeader extends Struct.ComponentSchema {
  collectionName: 'components_pages_header';
  info: {
    displayName: 'Header';
  };
  attributes: {
    links: Schema.Attribute.Component<'navigation.link', true>;
    logo: Schema.Attribute.Media<'images'>;
    siteName: Schema.Attribute.String;
  };
}

export interface PagesHero extends Struct.ComponentSchema {
  collectionName: 'components_pages_hero';
  info: {
    displayName: 'Hero';
  };
  attributes: {
    backgroundColor: Schema.Attribute.String;
    buttonHref: Schema.Attribute.String;
    buttonLabel: Schema.Attribute.String;
    description: Schema.Attribute.Text;
    eyebrow: Schema.Attribute.String;
    highlightedText: Schema.Attribute.Text;
    highlightedTextSize: Schema.Attribute.Integer &
      Schema.Attribute.SetMinMax<
        {
          max: 150;
          min: 50;
        },
        number
      > &
      Schema.Attribute.DefaultTo<100>;
    image: Schema.Attribute.Media<'images'>;
    textColor: Schema.Attribute.String;
    title: Schema.Attribute.Text;
    titleSize: Schema.Attribute.Integer &
      Schema.Attribute.SetMinMax<
        {
          max: 150;
          min: 50;
        },
        number
      > &
      Schema.Attribute.DefaultTo<100>;
    video: Schema.Attribute.Media<'videos'>;
    visible: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>;
  };
}

export interface PagesMarquee extends Struct.ComponentSchema {
  collectionName: 'components_pages_marquee';
  info: {
    displayName: 'Marquee';
  };
  attributes: {
    backgroundColor: Schema.Attribute.String;
    items: Schema.Attribute.Component<'marquee.item', true>;
    textColor: Schema.Attribute.String;
    visible: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>;
  };
}

export interface PagesNews extends Struct.ComponentSchema {
  collectionName: 'components_pages_news';
  info: {
    displayName: 'News';
  };
  attributes: {
    backgroundColor: Schema.Attribute.String;
    buttonHref: Schema.Attribute.String;
    buttonLabel: Schema.Attribute.String;
    description: Schema.Attribute.Text;
    eyebrow: Schema.Attribute.String;
    pressItems: Schema.Attribute.Relation<
      'oneToMany',
      'api::press-item.press-item'
    >;
    quote: Schema.Attribute.Text;
    textColor: Schema.Attribute.String;
    title: Schema.Attribute.String;
    visible: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>;
  };
}

export interface PagesPrivateGallery extends Struct.ComponentSchema {
  collectionName: 'components_pages_private_galleries';
  info: {
    description: 'Copy and colors for the private gallery access and gallery view.';
    displayName: 'Private Gallery Page';
  };
  attributes: {
    accentColor: Schema.Attribute.String &
      Schema.Attribute.DefaultTo<'#9A6F2C'>;
    accessCheckEyebrow: Schema.Attribute.String &
      Schema.Attribute.DefaultTo<'A PRIVATE COLLECTION'>;
    accessCheckTitle: Schema.Attribute.String &
      Schema.Attribute.DefaultTo<'Enter your email'>;
    accessDeniedMessage: Schema.Attribute.Text &
      Schema.Attribute.DefaultTo<'We couldn\u2019t find active gallery access for that email. Check the address or contact us for help.'>;
    backgroundColor: Schema.Attribute.String &
      Schema.Attribute.DefaultTo<'#F8F4EB'>;
    backgroundEndColor: Schema.Attribute.String &
      Schema.Attribute.DefaultTo<'#E8DFD0'>;
    backgroundMiddleColor: Schema.Attribute.String &
      Schema.Attribute.DefaultTo<'#F2ECE1'>;
    borderColor: Schema.Attribute.String &
      Schema.Attribute.DefaultTo<'#D4C8B1'>;
    buttonColor: Schema.Attribute.String &
      Schema.Attribute.DefaultTo<'#C9A050'>;
    buttonTextColor: Schema.Attribute.String &
      Schema.Attribute.DefaultTo<'#171510'>;
    checkingLabel: Schema.Attribute.String &
      Schema.Attribute.DefaultTo<'Checking access\u2026'>;
    description: Schema.Attribute.Text &
      Schema.Attribute.DefaultTo<'Enter the email address approved for access to view this private collection.'>;
    emailLabel: Schema.Attribute.String &
      Schema.Attribute.DefaultTo<'Email address'>;
    emailPlaceholder: Schema.Attribute.String &
      Schema.Attribute.DefaultTo<'you@example.com'>;
    emptyGalleryMessage: Schema.Attribute.Text &
      Schema.Attribute.DefaultTo<'There are no photos in the gallery yet. Please check back later.'>;
    errorMessage: Schema.Attribute.Text &
      Schema.Attribute.DefaultTo<'We couldn\u2019t check access right now. Please try again.'>;
    eyebrow: Schema.Attribute.String &
      Schema.Attribute.DefaultTo<'BOTT MONUMENT \u00B7 PRIVATE GALLERY'>;
    mutedTextColor: Schema.Attribute.String &
      Schema.Attribute.DefaultTo<'#746D61'>;
    submitLabel: Schema.Attribute.String &
      Schema.Attribute.DefaultTo<'Open the gallery'>;
    surfaceColor: Schema.Attribute.String &
      Schema.Attribute.DefaultTo<'#FFFFFF'>;
    surfaceTextColor: Schema.Attribute.String &
      Schema.Attribute.DefaultTo<'#1E1208'>;
    textColor: Schema.Attribute.String & Schema.Attribute.DefaultTo<'#1E1208'>;
    title: Schema.Attribute.String &
      Schema.Attribute.DefaultTo<'A collection of memories'>;
  };
}

export interface PagesShowroom extends Struct.ComponentSchema {
  collectionName: 'components_pages_showroom';
  info: {
    displayName: 'Showroom';
  };
  attributes: {
    backgroundColor: Schema.Attribute.String;
    buttonHref: Schema.Attribute.String;
    buttonLabel: Schema.Attribute.String;
    description: Schema.Attribute.Text;
    eyebrow: Schema.Attribute.String;
    image: Schema.Attribute.Media<'images'>;
    showroom: Schema.Attribute.Component<'showroom.details', false>;
    textColor: Schema.Attribute.String;
    textMoveHorizontal: Schema.Attribute.Integer &
      Schema.Attribute.SetMinMax<
        {
          max: 10;
          min: -10;
        },
        number
      > &
      Schema.Attribute.DefaultTo<0>;
    textMoveVertical: Schema.Attribute.Integer &
      Schema.Attribute.SetMinMax<
        {
          max: 10;
          min: -10;
        },
        number
      > &
      Schema.Attribute.DefaultTo<0>;
    title: Schema.Attribute.String;
    visible: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>;
  };
}

export interface PagesTestimonials extends Struct.ComponentSchema {
  collectionName: 'components_pages_testimonials';
  info: {
    displayName: 'Testimonials';
  };
  attributes: {
    backgroundColor: Schema.Attribute.String;
    comments: Schema.Attribute.Relation<'oneToMany', 'api::comment.comment'>;
    description: Schema.Attribute.Text;
    textColor: Schema.Attribute.String;
    title: Schema.Attribute.String;
    visible: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>;
  };
}

export interface SharedSeo extends Struct.ComponentSchema {
  collectionName: 'components_shared_seo';
  info: {
    displayName: 'Page SEO';
  };
  attributes: {
    metaDescription: Schema.Attribute.Text;
    metaImage: Schema.Attribute.Media<'images'>;
    metaTitle: Schema.Attribute.String;
  };
}

export interface SharedStat extends Struct.ComponentSchema {
  collectionName: 'components_shared_stats';
  info: {
    displayName: 'Statistic';
  };
  attributes: {
    label: Schema.Attribute.String & Schema.Attribute.Required;
    value: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface ShowroomDetails extends Struct.ComponentSchema {
  collectionName: 'components_showroom_details';
  info: {
    displayName: 'Showroom Details';
  };
  attributes: {
    appointment: Schema.Attribute.String;
    appointmentColor: Schema.Attribute.String;
    appointmentSize: Schema.Attribute.Enumeration<
      ['small', 'medium', 'large', 'xlarge']
    > &
      Schema.Attribute.DefaultTo<'medium'>;
    detailsBackgroundColor: Schema.Attribute.String;
    detailsBackgroundOpacity: Schema.Attribute.Integer &
      Schema.Attribute.SetMinMax<
        {
          max: 100;
          min: 0;
        },
        number
      > &
      Schema.Attribute.DefaultTo<85>;
    hours: Schema.Attribute.Text;
    hoursColor: Schema.Attribute.String;
    hoursSize: Schema.Attribute.Enumeration<
      ['small', 'medium', 'large', 'xlarge']
    > &
      Schema.Attribute.DefaultTo<'medium'>;
    location: Schema.Attribute.String;
    locationColor: Schema.Attribute.String;
    locationSize: Schema.Attribute.Enumeration<
      ['small', 'medium', 'large', 'xlarge']
    > &
      Schema.Attribute.DefaultTo<'medium'>;
    statistics: Schema.Attribute.Component<'shared.stat', true>;
    visitTitle: Schema.Attribute.String;
    visitTitleColor: Schema.Attribute.String;
    visitTitleSize: Schema.Attribute.Enumeration<
      ['small', 'medium', 'large', 'xlarge']
    > &
      Schema.Attribute.DefaultTo<'medium'>;
  };
}

export interface ThemeHeaderScroll extends Struct.ComponentSchema {
  collectionName: 'components_theme_header_scroll';
  info: {
    description: 'Add a rule per section. The first enabled matching rule wins; other sections use the normal header colors.';
    displayName: 'Header Color Rule';
  };
  attributes: {
    backgroundColor: Schema.Attribute.String &
      Schema.Attribute.DefaultTo<'#0A0A0A'>;
    enabled: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>;
    section: Schema.Attribute.Enumeration<
      [
        'hero',
        'marqueeStrip',
        'founder',
        'work',
        'press-clippings',
        'gallery',
        'showroom',
        'testimonials',
        'contact',
        'footer',
      ]
    > &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'work'>;
    textColor: Schema.Attribute.String & Schema.Attribute.DefaultTo<'#F5F5F0'>;
  };
}

export interface ThemeSectionColors extends Struct.ComponentSchema {
  collectionName: 'components_theme_section_colors';
  info: {
    description: 'Optional #RRGGBB colors. Empty fields retain the original design. End/middle colors create a gradient; overlay is the showroom photo shade. Surface colors control cards and dialogs; button colors control actions.';
    displayName: 'Section Colors';
  };
  attributes: {
    accentColor: Schema.Attribute.String;
    avatarColor: Schema.Attribute.String;
    backgroundColor: Schema.Attribute.String;
    backgroundEndColor: Schema.Attribute.String;
    backgroundMiddleColor: Schema.Attribute.String;
    borderColor: Schema.Attribute.String;
    buttonColor: Schema.Attribute.String;
    buttonTextColor: Schema.Attribute.String;
    gradientAngle: Schema.Attribute.Integer &
      Schema.Attribute.SetMinMax<
        {
          max: 360;
          min: 0;
        },
        number
      > &
      Schema.Attribute.DefaultTo<120>;
    mutedTextColor: Schema.Attribute.String;
    overlayColor: Schema.Attribute.String;
    surfaceColor: Schema.Attribute.String;
    surfaceTextColor: Schema.Attribute.String;
    textColor: Schema.Attribute.String;
  };
}

declare module '@strapi/strapi' {
  export namespace Public {
    export interface ComponentSchemas {
      'contact.details': ContactDetails;
      'footer.details': FooterDetails;
      'gallery.access': GalleryAccess;
      'marquee.item': MarqueeItem;
      'navigation.link': NavigationLink;
      'pages.contact': PagesContact;
      'pages.featured-in': PagesFeaturedIn;
      'pages.founder': PagesFounder;
      'pages.gallery': PagesGallery;
      'pages.header': PagesHeader;
      'pages.hero': PagesHero;
      'pages.marquee': PagesMarquee;
      'pages.news': PagesNews;
      'pages.private-gallery': PagesPrivateGallery;
      'pages.showroom': PagesShowroom;
      'pages.testimonials': PagesTestimonials;
      'shared.seo': SharedSeo;
      'shared.stat': SharedStat;
      'showroom.details': ShowroomDetails;
      'theme.header-scroll': ThemeHeaderScroll;
      'theme.section-colors': ThemeSectionColors;
    }
  }
}
