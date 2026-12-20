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
      sub: 'M3dj0 n4guluh4n 4k0 4n4k..' },
    { media: 'assets/error-unequal-2.png', alt: 'Unequal vectors, variant 2',
      title: 'Error!', oops: 'ENGGKKK!!',
      message: 'These vectors are not the same size.',
      sub: 'So hindi ka pantay because..?' },
    { media: 'assets/error-unequal-3.gif', alt: 'Unequal vectors, variant 3',
      title: 'Error!', oops: 'Me pag may sumama na di ko kilala:',
      message: 'Vectors can only work together if they have equal elements.',
      sub: 'im so freaking iskerd...' }
  ],

  /* Nothing was typed in (all cells, or some cells, are empty) */
  empty: [
    { media: 'assets/error-empty-1.png', alt: 'No input, variant 1',
      title: 'Error!', oops: 'Nothing here...',
      message: 'There was no input!',
      sub: 'Did Thanos erase it as well?' },
    { media: 'assets/error-empty-2.png', alt: 'No input, variant 2',
      title: 'Error!', oops: 'Ooops Ooops Ooops!',
      message: 'There is nothing to calculate yet!',
      sub: 'Jane andito ka pa ba?' },
    { media: 'assets/error-empty-3.gif', alt: 'No input, variant 3',
      title: 'Error!', oops: 'ENGGKKK!!',
      message: 'Please fill in every cell first.',
      sub: 'MAY ELEMENTS BA SA BOX!?' }
  ]
};
