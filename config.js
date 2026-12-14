/* ViarnTech site settings: edit these two values before going live.

   companyEmail  Your business inbox. The chatbot shows it and opens a
                 pre-filled email to it when no formEndpoint is set.
   formEndpoint  A form service URL that emails you each submission, e.g. a
                 Formspree form (https://formspree.io/f/xxxxxxx), an Azure
                 Function or an AWS Lambda. Used by the chatbot and the
                 contact form. Currently FormSubmit, which emails each enquiry to companyEmail.            */
window.VIARN_CONFIG = {
  companyEmail: 'viarntech@gmail.com',
  formEndpoint: 'https://formsubmit.co/ajax/viarntech@gmail.com'
};
