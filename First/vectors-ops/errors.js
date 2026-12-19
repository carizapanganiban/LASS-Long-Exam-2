/* =====================================================================
   ERROR POP-UP CONTENT  -  edit THIS file only to customize the errors.
   Each error type has a list of variants. One variant is picked at random
   each time the error happens (never the same one twice in a row).
   Add or delete variants freely (1 or more per error).

   Fields per variant:
     media   : path to an image OR a video. Images: .png .jpg .gif .webp
               Videos (auto-play, muted, looping): .mp4 .webm
               Example: media: 'assets/my-cat.gif'   or   'assets/oops.mp4'
     alt     : short description of the image (for screen readers)
     title   : big heading            (default "Error!")
     oops    : small line under title (default "Ooops Ooops Ooops!")
     message : the main error text
     sub     : smaller line under the message
   ===================================================================== */
window.ERROR_VARIANTS = {

  /* Vectors have a different number of elements (rows) */
  unequal: [
    { media: 'assets/error-unequal-1.png', alt: 'Unequal vectors, variant 1',
      title: 'Error!', oops: 'Ooops Ooops Ooops!',
      message: 'Both vectors must have an equal number of element!',
      sub: 'Hmm... let’s head back to basic vectors.' },
    { media: 'assets/error-unequal-2.png', alt: 'Unequal vectors, variant 2',
      title: 'Error!', oops: 'Sizes don’t match!',
      message: 'These vectors are not the same size.',
      sub: 'Add or remove rows until they have the same number of elements.' },
    { media: 'assets/error-unequal-3.png', alt: 'Unequal vectors, variant 3',
      title: 'Error!', oops: 'Dimension mismatch!',
      message: 'Vectors can only work together if they have equal elements.',
      sub: 'Check the Rows buttons and try again.' }
  ],

  /* Nothing was typed in (all cells, or some cells, are empty) */
  empty: [
    { media: 'assets/error-empty-1.png', alt: 'No input, variant 1',
      title: 'Error!', oops: 'Ooops Ooops Ooops!',
      message: 'There was no input!',
      sub: 'Did Thanos erase it as well?' },
    { media: 'assets/error-empty-2.png', alt: 'No input, variant 2',
      title: 'Error!', oops: 'Nothing here...',
      message: 'There is nothing to calculate yet!',
      sub: 'The cells are empty. Did the numbers just vanish?' },
    { media: 'assets/error-empty-3.png', alt: 'No input, variant 3',
      title: 'Error!', oops: 'Empty cells!',
      message: 'Please fill in every cell first.',
      sub: 'Type a number in each box, then press CALCULATE!' }
  ]
};
