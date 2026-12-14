/* Devsynth changes.js: behaviour changes asked for after approval. The approved design scripts are not edited.
   2026-10-15 (phone, touch screens only):
   1. Autoplay carousels pause while a finger is on them and carry on after it is lifted.
      - Services tabs ([data-svc]): the design script skips hover on touch screens, so we set its own "is-paused" class.
      - Industries ([data-ind]): the design script pauses on mouseenter / mouseleave, so we send those two events to the section.
      - Case studies on the landing pages ([data-cases], lp.js): lp.js stops on "ds:motion", so we send that event (resumes 6 s after release;
        a visitor's own Pause choice, html.ds-still, is respected).
      - Case study hero ([data-cs-tiles], case-study.js): it pauses on mouseenter and restarts on mouseleave.
      The hero sprint board animation is not a slide show and has no hold hook, so it is left alone.
   2. Swipe left / right on the slide area of the Services tabs and the Industries panel changes the slide (clicks the next / previous tab).
   Nothing runs on devices without touch. */
(function () {
	'use strict';
	if ( ! ( 'ontouchstart' in window ) && ! navigator.maxTouchPoints ) {
		return;
	}
	var still = function () {
		return document.documentElement.classList.contains( 'ds-still' );
	};
	// A tap makes the browser send its own mouse events (incl. mouseenter) right after touchend; leaving a moment later
	// makes sure our mouseleave is the last word, otherwise the carousel would stay paused (sticky hover).
	var leaveLater = function (r) {
		clearTimeout( r._dsLeave );
		r._dsLeave = setTimeout( function () {
			r.dispatchEvent( new MouseEvent( 'mouseleave' ) ); }, 500 );
	};
	var holds = [
		{
			sel: '[data-svc]',
			down: function (r) {
				r.classList.add( 'is-paused' ); },
			up: function (r) {
				r.classList.remove( 'is-paused' ); }
		},
		{
			sel: '[data-ind]',
			down: function (r) {
				clearTimeout( r._dsLeave ); r.dispatchEvent( new MouseEvent( 'mouseenter' ) ); },
			up: function (r) {
				leaveLater( r ); }
		},
		{
			sel: '[data-cases]',
			down: function () {
				document.dispatchEvent( new CustomEvent( 'ds:motion', { detail: { off: true } } ) ); },
			up: function () {
				document.dispatchEvent( new CustomEvent( 'ds:motion', { detail: { off: still() } } ) ); }
		},
		{
			sel: '[data-cs-tiles]',
			down: function (r) {
				clearTimeout( r._dsLeave ); r.dispatchEvent( new MouseEvent( 'mouseenter' ) ); },
			up: function (r) {
				leaveLater( r ); }
		}
	];
	var active = null, sx = 0, sy = 0, swipeBox = null, swipeRoot = null;
	// swipe areas: the slide itself (not the tab row, which scrolls sideways by itself)
	var swipes = [
		{ sel: '.dsh-svc__panels', tabs: '[data-svc]', tab: '[role=tab]', on: '.is-active' },
		{ sel: '.dsh-ind__stage', tabs: '[data-ind]', tab: '.dsh-ind__row', on: '.is-on' },
			// Contact page "Your Industry" card
			{ sel: '.ci-win', tabs: '[data-ci]', tab: '[role=tab]', on: '[aria-selected=true]' }
	];
	document.addEventListener(
		'touchstart',
		function (e) {
			var t = e.touches[0];
			sx = t.clientX; sy = t.clientY; swipeBox = null; active = null;
			for (var i = 0; i < holds.length; i++) {
				var r = e.target.closest( holds[i].sel );
				if ( r ) {
					active = { h: holds[i], r: r };
					holds[i].down( r );
					break;
				}
			}
			for (var j = 0; j < swipes.length; j++) {
				if ( e.target.closest( swipes[j].sel ) ) {
					swipeBox = swipes[j];
					swipeRoot = e.target.closest( swipes[j].tabs );
					break;
				}
			}
		},
		{ passive: true }
	);
	function release(e, cancelled) {
		if ( swipeBox && ! cancelled && e.changedTouches.length ) {
			var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
			if ( Math.abs( dx ) > 50 && Math.abs( dx ) > Math.abs( dy ) * 1.5 ) {
				var root = swipeRoot, tabs = root ? [].slice.call( root.querySelectorAll( swipeBox.tab ) ) : [];
				var cur  = tabs.findIndex( function (t) {
					return t.matches( swipeBox.on ); } );
				if ( cur > -1 && tabs.length ) {
					tabs[ ( cur + ( dx < 0 ? 1 : -1 ) + tabs.length ) % tabs.length ].click();
				}
			}
		}
		swipeBox = null;
		if ( active ) {
			active.h.up( active.r );
			active = null;
		}
	}
	document.addEventListener( 'touchend', function (e) {
		release( e, false ); }, { passive: true } );
	document.addEventListener( 'touchcancel', function (e) {
		release( e, true ); }, { passive: true } );
})();

/* 2026-10-15 (phone, max-width 640px): after a visitor TAPS a Services tab or an Industries option, the new slide is often below the
   screen. Scroll the shown panel up just under the sticky header (smooth). Not done when it is already fully visible, and never for the
   auto-advance timer (it does not click) or for script clicks (swipe): only real taps (event.isTrusted). */
(function () {
	'use strict';
	var tabs = '[data-svc] [role=tab], [data-ind] .dsh-ind__row';
	document.addEventListener( 'click', function (e) {
		if ( ! e.isTrusted || ! window.matchMedia( '(max-width: 640px)' ).matches ) {
			return;
		}
		var tab = e.target.closest ? e.target.closest( tabs ) : null;
		if ( ! tab ) {
			return;
		}
		var root = tab.closest( '[data-svc], [data-ind]' );
		setTimeout( function () {
			var panel = root.matches( '[data-svc]' ) ? root.querySelector( '.dsh-svc__panel.is-active' ) : root.querySelector( '.dsh-ind__stage' );
			var head  = document.querySelector( '.dsh-header' );
			if ( ! panel ) {
				return;
			}
			var hb = head ? head.getBoundingClientRect().bottom : 0, r = panel.getBoundingClientRect();
			// the slide animates in (small shift): measure the still box that holds it when there is one
			var box = root.matches( '[data-svc]' ) ? panel.parentElement.getBoundingClientRect() : r;
			if ( r.top >= hb && r.bottom <= window.innerHeight ) {
				return;
			}
			r = box;
			var still = document.documentElement.classList.contains( 'ds-still' ) || window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
			window.scrollTo( { top: Math.max( 0, window.pageYOffset + r.top - hb - 8 ), behavior: still ? 'auto' : 'smooth' } );
		}, 60 );
	} );
})();

/* 2026-10-15 (all screens): the case study / industry tab row (.sv-ind) on the landing pages is scrolled by lp.js every 6 s to keep the active
   tab in view. That pulled the row back while a visitor was scrolling it by hand. For 10 s after the visitor touches, wheels or drags the row,
   its own scrollTo (the one lp.js uses) is ignored; the active tab and slide still change. */
(function () {
	'use strict';
	[].forEach.call( document.querySelectorAll( '.sv-ind' ), function (row) {
		var until = 0, orig = row.scrollTo;
		var hold = function () {
			until = Date.now() + 10000; };
		row.scrollTo = function () {
			if ( Date.now() < until ) {
				return;
			}
			return orig.apply( row, arguments );
		};
		[ 'touchstart', 'touchmove', 'touchend', 'wheel', 'pointerdown' ].forEach( function (ev) {
			row.addEventListener( ev, hold, { passive: true } ); } );
	} );
})();

/* 2026-10-15 (phones, 640px and below): tapping a row in the blog "Good places to start" list scrolls the big featured card into view below
   the sticky header. Real taps only (e.isTrusted), so the 6 s auto-rotate (which does not click) never scrolls. */
(function () {
	'use strict';
	var root = document.querySelector( '[data-blg-spot]' );
	if ( ! root ) {
		return;
	}
	var card = root.querySelector( '.blg-spot__main' ) || root.querySelector( '.blg-featured' );
	if ( ! card ) {
		return;
	}
	[].forEach.call( root.querySelectorAll( '[data-blg-sel]' ), function (row) {
		row.addEventListener( 'click', function (e) {
			if ( ! e.isTrusted || ! window.matchMedia( '(max-width:640px)' ).matches ) {
				return;
			}
			var hd = document.querySelector( '.dsh-header' );
			var hb = hd ? hd.getBoundingClientRect().bottom : 0;
			var r = card.getBoundingClientRect();
			var still = document.documentElement.classList.contains( 'ds-still' ) || window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
			window.scrollTo( { top: Math.max( 0, window.pageYOffset + r.top - hb - 8 ), behavior: still ? 'auto' : 'smooth' } );
		} );
	} );
})();

/* 2026-10-16 (Technology and tools, 1100px and below = the layout is one column: tabs on top, orbit below): choosing a group (a real tap or click on a
   legend box) scrolls the orbit into view under the sticky header, smooth. Not done when the whole orbit is already visible, when a box is switched off
   again, or for script / keyboard clicks (not trusted). Screens wider than 1100px (two columns) are not touched. */
(function () {
	'use strict';
	document.addEventListener( 'click', function (e) {
		var box = e.isTrusted && e.target.closest ? e.target.closest( '[data-tech-legend] li[data-g]' ) : null;
		if ( ! box || ! window.matchMedia( '(max-width: 1100px)' ).matches ) {
			return;
		}
		setTimeout( function () {
			var sec = box.closest( 'section' ), stage = sec && sec.querySelector( '.dsh-tech__stage' );
			if ( ! stage || ! box.classList.contains( 'is-pick' ) ) {
				return;
			}
			var head = document.querySelector( '.dsh-header' ), hb = head ? head.getBoundingClientRect().bottom : 0, r = stage.getBoundingClientRect();
			if ( r.top >= hb && r.bottom <= window.innerHeight ) {
				return;
			}
			var still = document.documentElement.classList.contains( 'ds-still' ) || window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
			window.scrollTo( { top: Math.max( 0, window.pageYOffset + r.top - hb - 12 ), behavior: still ? 'auto' : 'smooth' } );
		}, 80 );
	} );
})();

/* 2026-10-16 ("What we build" tab sections, 860px and below: Home Services tabs [data-svc], service pages [data-svc], Services page .sv-what [data-ind]):
   1. The tab row is replaced by "arrow - current tab name - arrow" (.ds-tabnav, styled in changes.css). The arrows click the previous / next tab of the
      design script, so everything it does stays the same. At the first / last tab the arrow is disabled (no loop).
   2. Tapping an arrow smooth-scrolls so the arrow bar sits just under the sticky header and the content card follows it.
   3. No automatic rotation at these widths: [data-svc] is kept in its own "is-paused" state (the design timer skips a paused section; "is-auto" is also
      removed so no progress line shows) and the Services page card gets a permanent "hold" (the design script's hover state; the fake mouseleave /
      focusout that would end it are swallowed). Wider screens: nothing here changes, the rotation works as designed (restored on resize).
   Swipe on the card is in the first block of this file (touch screens).
   2026-11-03: Home #industries uses the same bar (kinds entry with home:true); point 3 does not apply to it (its auto change runs, see the Industries block at the end). */
(function () {
	'use strict';
	var mq = window.matchMedia( '(max-width: 860px)' );
	var kinds = [
		{ sel: '[data-svc]', tab: '[role=tab]', on: '.is-active', list: '.dsh-svc__tabs', ind: false },
		{ sel: '.sv-what [data-ind]', tab: '.dsh-ind__row', on: '.is-on', list: '.dsh-ind__list', ind: true },
		// 2026-11-03: Home Industries gets the same arrows / name / "n of N" bar; its auto change keeps running (pause / resume: last block of this file)
		{ sel: '#industries [data-ind]', tab: '.dsh-ind__row', on: '.is-on', list: '.dsh-ind__list', ind: true, home: true }
	];
	var ARROW = {
		prev: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m15 18-6-6 6-6"/></svg>',
		next: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m9 18 6-6-6-6"/></svg>'
	};
	function label(tab, ind) {
		var el = tab.querySelector( ind ? 'b' : '.dsh-svc__lbl' );
		if ( ! el ) {
			return tab.textContent.trim();
		}
		var t = '';
		[].forEach.call(
			el.childNodes,
			function (n) {
				if ( 3 === n.nodeType ) {
					t += n.nodeValue;
				}
			}
		);
		return ( t || el.textContent ).trim();
	}
	// 2026-10-16: the name is written as two lines ("Mobile app" / "development", split at the space that makes the two halves most equal) so every
	// tab name has the same height; changes.css shows them as two lines on phones (430px and below) and as one line from 431px. One word: one line.
	function setName(el, text) {
		el.textContent = '';
		var words = text.split( /\s+/ ), cut = 0, best = 1e9, i;
		if ( words.length < 2 ) {
			el.textContent = text;
			return;
		}
		for ( i = 1; i < words.length; i++ ) {
			var d = Math.abs( words.slice( 0, i ).join( ' ' ).length - words.slice( i ).join( ' ' ).length );
			if ( d < best ) {
				best = d; cut = i;
			}
		}
		[ words.slice( 0, cut ).join( ' ' ), words.slice( cut ).join( ' ' ) ].forEach(
			function (line, j) {
				var l = document.createElement( 'span' );
				l.className = 'ds-tabnav__l'; l.textContent = line;
				if ( j ) {
					el.appendChild( document.createTextNode( ' ' ) );
				}
				el.appendChild( l );
			}
		);
	}
	function btn(cls, name, svg) {
		var b = document.createElement( 'button' );
		b.type = 'button'; b.className = 'ds-tabnav__btn ds-tabnav__btn--' + cls; b.setAttribute( 'aria-label', name ); b.innerHTML = svg;
		return b;
	}
	function setup(k, root) {
		var list = root.querySelector( k.list ), tabs = [].slice.call( root.querySelectorAll( k.tab ) );
		if ( ! list || tabs.length < 2 ) {
			return;
		}
		var nav = document.createElement( 'div' ), mid = document.createElement( 'div' ), t = document.createElement( 'span' ), n = document.createElement( 'span' );
		var prev = btn( 'prev', 'Previous tab', ARROW.prev ), next = btn( 'next', 'Next tab', ARROW.next );
		nav.className = 'ds-tabnav'; nav.setAttribute( 'role', 'group' ); nav.setAttribute( 'aria-label', 'Choose a tab' );
		mid.className = 'ds-tabnav__mid'; t.className = 'ds-tabnav__t'; n.className = 'ds-tabnav__n';
		mid.setAttribute( 'aria-live', 'polite' ); mid.setAttribute( 'aria-atomic', 'true' );
		mid.appendChild( t ); mid.appendChild( n ); nav.appendChild( prev ); nav.appendChild( mid ); nav.appendChild( next );
		list.parentNode.insertBefore( nav, list );
		function cur() {
			return tabs.findIndex(
				function (x) {
					return x.matches( k.on );
				}
			);
		}
		function sync() {
			var i = Math.max( 0, cur() );
			setName( t, label( tabs[ i ], k.ind ) ); n.textContent = ( i + 1 ) + ' of ' + tabs.length;
			prev.disabled = 0 === i; next.disabled = i === tabs.length - 1;
		}
		function go(d) {
			var i = cur() + d;
			if ( i < 0 || i >= tabs.length ) {
				return;
			}
			tabs[ i ].click();
			setTimeout(
				function () {
					var head = document.querySelector( '.dsh-header' ), hb = head ? head.getBoundingClientRect().bottom : 0, off = nav.getBoundingClientRect().top - hb - 24;
					if ( Math.abs( off ) < 6 ) {
						return;
					}
					var still = document.documentElement.classList.contains( 'ds-still' ) || window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
					window.scrollTo( { top: Math.max( 0, window.pageYOffset + off ), behavior: still ? 'auto' : 'smooth' } );
				},
				60
			);
		}
		prev.addEventListener( 'click', function () {
			go( -1 );
		} );
		next.addEventListener( 'click', function () {
			go( 1 );
		} );
		sync();
		if ( 'MutationObserver' in window ) {
			new MutationObserver( sync ).observe( list, { subtree: true, attributes: true, attributeFilter: [ 'class' ] } );
		}
		// 3. no auto-rotation on phones / small tablets
		if ( k.ind && ! k.home ) {
			var held = false;
			var hold = function () {
				if ( mq.matches ) {
					root.dispatchEvent( new MouseEvent( 'mouseenter' ) );
					held = true;
				}
			};
			[ 'mouseleave', 'focusout' ].forEach(
				function (ev) {
					root.addEventListener(
						ev,
						function (e) {
							if ( mq.matches ) {
								e.stopImmediatePropagation();
							}
						},
						true
					);
				}
			);
			if ( 'complete' === document.readyState ) {
				hold();
			} else {
				window.addEventListener( 'load', hold );
			}
			mq.addEventListener(
				'change',
				function () {
					if ( mq.matches ) {
						hold();
					} else if ( held ) {
						root.dispatchEvent( new MouseEvent( 'mouseleave' ) );
						held = false;
					}
				}
			);
		} else {
			var hadAuto = root.classList.contains( 'is-auto' );
			var enforce = function () {
				if ( ! mq.matches ) {
					return;
				}
				if ( root.classList.contains( 'is-auto' ) ) {
					hadAuto = true;
					root.classList.remove( 'is-auto' );
				}
				if ( ! root.classList.contains( 'is-paused' ) ) {
					root.classList.add( 'is-paused' );
				}
			};
			if ( 'MutationObserver' in window ) {
				new MutationObserver( enforce ).observe( root, { attributes: true, attributeFilter: [ 'class' ] } );
			}
			enforce();
			window.addEventListener( 'load', enforce );
			mq.addEventListener(
				'change',
				function () {
					if ( mq.matches ) {
						enforce();
					} else {
						if ( hadAuto ) {
							root.classList.add( 'is-auto' );
						}
						root.classList.remove( 'is-paused' );
					}
				}
			);
		}
	}
	kinds.forEach(
		function (k) {
			[].forEach.call(
				document.querySelectorAll( k.sel ),
				function (root) {
					setup( k, root );
				}
			);
		}
	);
})();

/* 2026-10-16 (mouse / pen drag, 1023px and below): the swipe code in the first block only runs on touch screens, so on a narrow desktop window (or a
   tablet with a pen) the Industries card, the Services "What we build" card and the service page tab cards could not be grabbed. Same swipe with the
   mouse: press on the card, drag sideways more than 50px (and clearly more sideways than up / down) and let go = previous / next tab (clicks the tab, as
   the touch swipe does). The click that ends a drag is swallowed so no link opens. Touch is left to the first block. Wider windows are not touched. */
(function () {
	'use strict';
	var areas = [
		{ sel: '.dsh-svc__panels', root: '[data-svc]', tab: '[role=tab]', on: '.is-active' },
		{ sel: '.dsh-ind__stage', root: '[data-ind]', tab: '.dsh-ind__row', on: '.is-on' },
			// Contact page "Your Industry" card
			{ sel: '.ci-win', root: '[data-ci]', tab: '[role=tab]', on: '[aria-selected=true]' }
	];
	var mq = window.matchMedia( '(max-width: 1023px)' ), drag = null, dragged = 0;
	document.addEventListener(
		'pointerdown',
		function (e) {
			drag = null;
			if ( 'touch' === e.pointerType || 0 !== e.button || ! mq.matches || ! e.target.closest ) {
				return;
			}
			for ( var i = 0; i < areas.length; i++ ) {
				var a = e.target.closest( areas[ i ].sel );
				if ( a ) {
					drag = { a: areas[ i ], x: e.clientX, y: e.clientY, root: a.closest( areas[ i ].root ) };
					return;
				}
			}
		}
	);
	document.addEventListener(
		'pointerup',
		function (e) {
			var d = drag;
			drag = null;
			if ( ! d || ! d.root ) {
				return;
			}
			var dx = e.clientX - d.x, dy = e.clientY - d.y;
			if ( Math.abs( dx ) > 50 && Math.abs( dx ) > Math.abs( dy ) * 1.5 ) {
				var tabs = [].slice.call( d.root.querySelectorAll( d.a.tab ) );
				var cur  = tabs.findIndex(
					function (t) {
						return t.matches( d.a.on );
					}
				);
				if ( cur > -1 && tabs.length ) {
					tabs[ ( cur + ( dx < 0 ? 1 : -1 ) + tabs.length ) % tabs.length ].click();
					dragged = Date.now();
				}
			}
		}
	);
	document.addEventListener(
		'click',
		function (e) {
			if ( Date.now() - dragged < 400 ) {
				e.preventDefault();
				e.stopPropagation();
			}
		},
		true
	);
})();

/* 2026-10-16 (service pages and landing pages, 860px and below = the stacked slider layout): the case study slider ([data-cases], lp.js) steps through the
   cards in their saved order, but the saved order is not the tab order (Fintech, B2B Sales, Fintech, E-commerce ...), so the highlighted tab went
   Fintech - B2B - Fintech - E-commerce and looked like it jumped back or skipped a tab. lp.js keeps its own list of the card boxes and cannot be edited,
   so once, when the page loads, the CONTENT of the cards is re-dealt (same boxes, same dots, same arrows and swipe) so that the cards follow the tab
   order: 1..N, then back to 1. The card that was showing stays showing. Wider screens are not touched (same cause there, reported). */
(function () {
	'use strict';
	var root = document.querySelector( '[data-cases]' );
	if ( ! root || ! window.matchMedia( '(max-width: 860px)' ).matches ) {
		return;
	}
	var sec   = root.closest( 'section' );
	var cards = [].slice.call( root.querySelectorAll( '.sv-case' ) );
	var tabs  = [].slice.call( sec.querySelectorAll( '.sv-ind button' ) ).map(
		function (t) {
			return t.getAttribute( 'data-industry' );
		}
	);
	if ( cards.length < 3 || ! tabs.length ) {
		return;
	}
	var items = cards.map(
		function (c, i) {
			var k = tabs.indexOf( c.getAttribute( 'data-industry' ) );
			return {
				i: i,
				k: k < 0 ? 999 : k,
				kids: [].slice.call( c.childNodes ),
				ind: c.getAttribute( 'data-industry' ),
				cs: c.getAttribute( 'data-case' ),
				label: c.getAttribute( 'aria-label' ) || ''
			};
		}
	);
	var sorted = items.slice().sort(
		function (a, b) {
			return a.k - b.k || a.i - b.i;
		}
	);
	if ( sorted.every(
		function (it, n) {
			return it.i === n;
		}
	) ) {
		return;
	}
	var active = cards.findIndex(
		function (c) {
			return c.classList.contains( 'is-on' );
		}
	);
	cards.forEach(
		function (c, n) {
			var it = sorted[ n ];
			it.kids.forEach(
				function (node) {
					c.appendChild( node );
				}
			);
			c.setAttribute( 'data-industry', it.ind );
			if ( null === it.cs ) {
				c.removeAttribute( 'data-case' );
			} else {
				c.setAttribute( 'data-case', it.cs );
			}
			c.setAttribute( 'aria-label', it.label.replace( /^\d+ of (\d+)/, ( n + 1 ) + ' of $1' ) );
		}
	);
	var now = sorted.findIndex(
		function (it) {
			return it.i === active;
		}
	);
	if ( active > -1 && now > -1 && now !== active ) {
		var dot = sec.querySelectorAll( '.sv-cases__dots button' )[ now ];
		if ( dot ) {
			dot.click();
		}
	}
})();

/* 2026-10-16 (blog hero, 1023px and below): the three stacked "Latest post" cards can be flipped through. A swipe (touch) or a drag with the mouse
   (narrow window) moves the next / previous card to the front. The design already has three places (classes blg-fan__card--1, --2, --3: left, middle
   = front, right); the swipe hands the places round, CSS (changes.css) slides the cards there. There is no auto-rotation. The gentle floating stops
   while the visitor touches and for 3 s after (.is-held). The tap or click that ends a swipe is swallowed so no post opens. Wider windows are not touched. */
(function () {
	'use strict';
	var fan = document.querySelector( '[data-blg-fan]' );
	if ( ! fan ) {
		return;
	}
	var cards = [].slice.call( fan.querySelectorAll( '.blg-fan__card' ) );
	if ( 3 !== cards.length ) {
		return;
	}
	var mq = window.matchMedia( '(max-width: 1023px)' ), slot = [ 1, 2, 3 ], swiped = 0, hold = 0, sx = null, sy = null, px = null, py = null;
	var held = function () {
		fan.classList.add( 'is-held' );
		clearTimeout( hold );
		hold = setTimeout(
			function () {
				fan.classList.remove( 'is-held' ); },
			3000
		);
	};
	var move = function (dir) {
		slot = slot.map(
			function (s) {
				return ( ( ( s - 1 - dir ) % 3 ) + 3 ) % 3 + 1;
			}
		);
		cards.forEach(
			function (c, i) {
				c.classList.remove( 'blg-fan__card--1', 'blg-fan__card--2', 'blg-fan__card--3', 'is-up' );
				c.classList.add( 'blg-fan__card--' + slot[ i ] );
			}
		);
		swiped = Date.now();
	};
	var test = function (dx, dy, min) {
		if ( Math.abs( dx ) > min && Math.abs( dx ) > Math.abs( dy ) * 1.2 ) {
			move( dx < 0 ? 1 : -1 );
		}
	};
	fan.addEventListener(
		'touchstart',
		function (e) {
			if ( ! mq.matches ) {
				return;
			}
			sx = e.touches[ 0 ].clientX;
			sy = e.touches[ 0 ].clientY;
			held();
		},
		{ passive: true }
	);
	fan.addEventListener(
		'touchend',
		function (e) {
			if ( null === sx ) {
				return;
			}
			var t = e.changedTouches[ 0 ];
			test( t.clientX - sx, t.clientY - sy, 40 );
			sx = null;
			held();
		},
		{ passive: true }
	);
	fan.addEventListener(
		'touchcancel',
		function () {
			sx = null; },
		{ passive: true }
	);
	fan.addEventListener(
		'pointerdown',
		function (e) {
			if ( 'touch' === e.pointerType || 0 !== e.button || ! mq.matches ) {
				return;
			}
			px = e.clientX;
			py = e.clientY;
			held();
		}
	);
	fan.addEventListener(
		'pointerup',
		function (e) {
			if ( null === px ) {
				return;
			}
			test( e.clientX - px, e.clientY - py, 50 );
			px = null;
			held();
		}
	);
	fan.addEventListener(
		'dragstart',
		function (e) {
			if ( mq.matches ) {
				e.preventDefault();
			}
		}
	);
	fan.addEventListener(
		'click',
		function (e) {
			if ( Date.now() - swiped < 400 ) {
				e.preventDefault();
				e.stopPropagation();
			}
		},
		true
	);
})();

/* 2026-10-16 (header, 1023px and below only): the header hides when the visitor scrolls down and comes back at once on any scroll up (class
   .is-ds-hidden, changes.css moves it up). It stays while the first 8% of the page is on screen. It never hides while the mobile menu is open, while
   keyboard focus (focus-visible) is inside it, or for 1.5 s after an in-page jump or a tab tap (those scripts measure the header to place the target
   under it; it is put back without animation first). Moving to 1024px or wider puts it back. The page behaviour of core.js is not touched. */
(function () {
	'use strict';
	var hd = document.querySelector( '.dsh-header' );
	if ( ! hd ) {
		return;
	}
	var mq = window.matchMedia( '(max-width: 1023px)' ), root = document.documentElement;
	var last = window.pageYOffset, down = 0, hidden = false, calm = 0, tick = false;
	var show = function (instant) {
		if ( ! hidden ) {
			return;
		}
		hidden = false;
		if ( instant ) {
			hd.style.transition = 'none';
		}
		hd.classList.remove( 'is-ds-hidden' );
		if ( instant ) {
			void hd.offsetWidth;
			hd.style.transition = '';
		}
	};
	var focusIn = function () {
		try {
			return !! hd.querySelector( ':focus-visible' );
		} catch ( err ) {
			return false;
		}
	};
	var update = function () {
		tick = false;
		var y = Math.max( 0, window.pageYOffset ), dy = y - last, max = root.scrollHeight - window.innerHeight;
		last = y;
		if ( ! mq.matches || hd.classList.contains( 'is-open' ) || root.classList.contains( 'dsh-mnav-open' ) || focusIn() ) {
			down = 0;
			show( false );
			return;
		}
		if ( y > max + 1 ) {
			return; // rubber band at the bottom of the page.
		}
		if ( dy < 0 ) {
			down = 0;
			show( false );
			return;
		}
		if ( y < root.scrollHeight * 0.08 || Date.now() < calm ) {
			down = 0;
			show( false );
			return;
		}
		down += dy;
		if ( down >= 12 && ! hidden ) {
			hidden = true;
			hd.classList.add( 'is-ds-hidden' );
		}
	};
	window.addEventListener(
		'scroll',
		function () {
			if ( ! tick ) {
				tick = true;
				window.requestAnimationFrame( update );
			}
		},
		{ passive: true }
	);
	var jump = function () {
		calm = Date.now() + 1500;
		down = 0;
		show( true );
	};
	document.addEventListener(
		'click',
		function (e) {
			if ( ! e.isTrusted || ! mq.matches || ! e.target.closest ) {
				return;
			}
			var a = e.target.closest( 'a[href*="#"]' );
			var same = a && ( 0 === a.getAttribute( 'href' ).indexOf( '#' ) || ( a.pathname === window.location.pathname && a.hash ) );
			if ( same || e.target.closest( '[data-blg-sel], [data-svc], [data-ind], [data-tech-legend], .ds-tabnav' ) ) {
				jump();
			}
		},
		true
	);
	window.addEventListener( 'hashchange', jump );
	hd.addEventListener(
		'focusin',
		function () {
			if ( hidden && focusIn() ) {
				show( false );
			}
		}
	);
	var back = function () {
		if ( ! mq.matches ) {
			down = 0;
			show( true );
		}
	};
	if ( mq.addEventListener ) {
		mq.addEventListener( 'change', back );
	}
})();

/* 2026-10-16 (service pages, 1023px and below): tapping one of the three quick-pick tabs in "Prototype, no-code, MVP or full product?" (.svx-pair__pre)
   changes the comparison card below it, which was often below the screen (tablets 861-1023 px had no scroll at all). Scroll the card up just under
   the sticky header (smooth), real taps only (e.isTrusted). Not done when the whole card top is already just under the header. 1024px and wider: no scroll. */
(function () {
	'use strict';
	document.addEventListener( 'click', function (e) {
		var tab = e.isTrusted && e.target.closest ? e.target.closest( '.svx-pair__pre button' ) : null;
		if ( ! tab || ! window.matchMedia( '(max-width: 1023px)' ).matches ) {
			return;
		}
		var sec = tab.closest( 'section' ), card = sec && sec.querySelector( '[data-pair]' );
		if ( ! card ) {
			return;
		}
		setTimeout( function () {
			var head = document.querySelector( '.dsh-header' ), hb = head ? Math.max( 0, head.getBoundingClientRect().bottom ) : 0, r = card.getBoundingClientRect();
			if ( r.top >= hb && r.top <= hb + 40 ) {
				return;
			}
			var still = document.documentElement.classList.contains( 'ds-still' ) || window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
			window.scrollTo( { top: Math.max( 0, window.pageYOffset + r.top - hb - 8 ), behavior: still ? 'auto' : 'smooth' } );
		}, 60 );
	} );
})();

/* 2026-10-16 (service pages, 1023px and below): tapping one of the three plan options ("Web app", "iOS + Android", "Web + mobile") in "Your first version,
   week by week" (.sig-plan [data-q=plat]) changes the timeline chart below it, which is often off screen on phones and tablets. Scroll the timeline
   (.sig-plan__tl: heading, weeks and chart) up just under the sticky header (smooth), real taps only (e.isTrusted). Not done when the whole timeline
   is already in view. 1024px and wider: no scroll. */
(function () {
	'use strict';
	document.addEventListener( 'click', function (e) {
		var opt = e.isTrusted && e.target.closest ? e.target.closest( '.sig-plan [data-q="plat"] button' ) : null;
		if ( ! opt || ! window.matchMedia( '(max-width: 1023px)' ).matches ) {
			return;
		}
		var tl = opt.closest( '.sig-plan' ).querySelector( '.sig-plan__tl' );
		if ( ! tl ) {
			return;
		}
		setTimeout( function () {
			var head = document.querySelector( '.dsh-header' ), hb = head ? Math.max( 0, head.getBoundingClientRect().bottom ) : 0, r = tl.getBoundingClientRect();
			if ( r.top >= hb && r.bottom <= window.innerHeight ) {
				return;
			}
			var still = document.documentElement.classList.contains( 'ds-still' ) || window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
			window.scrollTo( { top: Math.max( 0, window.pageYOffset + r.top - hb - 8 ), behavior: still ? 'auto' : 'smooth' } );
		}, 60 );
	} );
})();

/* 2026-10-30 (QA, /ai-automation-audit/): the header button there is an on-page link (#book). A tap on a "#" link inside the open mobile menu
   closes the menu the same way the menu button does (core.js mnav(): aria-expanded, html.dsh-mnav-open, label). Calendly links
   (target=_blank) and normal page links are not "#" links, so they behave as before. core.js is not edited. */
( function () {
	var nav = document.querySelector( '.dsh-header__mnav' ), head = document.querySelector( '.dsh-header' ), tog = head && head.querySelector( '.dsh-header__toggle' );
	if ( ! nav || ! tog ) {
		return;
	}
	nav.addEventListener( 'click', function ( e ) {
		var a = e.target.closest && e.target.closest( 'a[href^="#"]' );
		if ( a && head.classList.contains( 'is-open' ) ) {
			tog.click();
		}
	} );
} )();

/* 2026-11-03 Home "Industries" (#industries [data-ind]): pause and resume of the auto change by clicks (no visible control).
   Why: the design script (blocks/industries/view.js, not edited) changes the tab every 3.5 s (one setInterval, started once, it only skips a tick while its
   "hold" flag is set). The flag is set by mouseenter / focusin and cleared by mouseleave / focusout. So: pause = send it a mouseenter and swallow every
   mouseleave / focusout of the section; resume = stop swallowing and send a focusout (clears the flag; the next tick moves on). Rules:
   - a click / tap / Enter / arrow key on an industry name (or a swipe, or the phone arrows) shows it and pauses;
   - while paused, a different name stays paused, the same name again resumes, a click / tap anywhere else (not the phone arrows) resumes;
   - hover pause (mouse) is the design's and stays for a pointer that enters the section; a resume by click does NOT re-hold it while the pointer is still inside.
   The swipe code and the phone arrows click the tab with a script click (not trusted); the design's own auto change never clicks, so any row click counts. */
(function () {
	'use strict';
	var root = document.querySelector( '#industries [data-ind]' );
	if ( ! root ) {
		return;
	}
	var halted = false, last = null;
	function pause() {
		halted = true;
		root.dispatchEvent( new MouseEvent( 'mouseenter' ) );
	}
	function resume() {
		halted = false;
		last = null;
		root.dispatchEvent( new FocusEvent( 'focusout', { bubbles: true } ) );
	}
	// While paused, nothing may end the design script's hold (real or sent mouseleave, focusout).
	[ 'mouseleave', 'focusout' ].forEach(
		function (type) {
			document.addEventListener(
				type,
				function (e) {
					if ( halted && ( e.target === root || ( root.contains( e.target ) && 'focusout' === type ) ) ) {
						e.stopPropagation();
					}
				},
				true
			);
		}
	);
	document.addEventListener(
		'click',
		function (e) {
			if ( ! e.target.closest ) {
				return;
			}
			var row = e.target.closest( '.dsh-ind__row' );
			if ( row && root.contains( row ) ) {
				if ( ! halted ) {
					pause();
					last = row;
				} else if ( row === last ) {
					resume();
				} else {
					last = row;
				}
				return;
			}
			if ( root.contains( e.target ) && e.target.closest( '.ds-tabnav__btn' ) ) {
				if ( ! halted ) {
					pause();
				}
				return;
			}
			if ( halted && e.isTrusted ) {
				resume();
			}
		},
		true
	);
	// An arrow key on a name counts as a click on the name it moves to.
	root.addEventListener(
		'keydown',
		function (e) {
			if ( ! e.target.closest || ! e.target.closest( '.dsh-ind__row' ) || ! /^Arrow(Up|Down|Left|Right)$/.test( e.key ) ) {
				return;
			}
			if ( ! halted ) {
				pause();
			}
			setTimeout(
				function () {
					last = document.activeElement && document.activeElement.closest ? document.activeElement.closest( '.dsh-ind__row' ) : null;
				},
				0
			);
		},
		true
	);
})();

/* 2026-11-03 Home contact form (form.dsh-contact__form): a message under the name / email field when the visitor leaves it empty or wrong (blur) or submits.
   Why: only one generic line showed, and only on submit. The texts are in the block's editable fields (#c-name-err, #c-email-err, rendered hidden by render.php).
   This only adds messages and the .is-bad class (red border, changes.css); submit, the generic #c-err, aria-invalid, honeypot and sending are the design script's. */
(function () {
	'use strict';
	var form = document.querySelector( 'form.dsh-contact__form' );
	if ( ! form ) {
		return;
	}
	var fields = [
		{ input: form.querySelector( '[name=name]' ), msg: document.getElementById( 'c-name-err' ), ok: function (v) {
			return '' !== v.trim(); } },
		{ input: form.querySelector( '[name=email]' ), msg: document.getElementById( 'c-email-err' ), ok: function (v) {
			return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test( v.trim() ); } }
	].filter(
		function (f) {
			return f.input && f.msg;
		}
	);
	function show(f, bad) {
		var wrap = f.input.closest( '.dsh-contact__fld' );
		f.msg.hidden = ! bad;
		if ( wrap ) {
			wrap.classList.toggle( 'is-bad', bad );
		}
		f.input.setAttribute( 'aria-invalid', bad ? 'true' : 'false' );
	}
	fields.forEach(
		function (f) {
			f.input.addEventListener(
				'blur',
				function () {
					show( f, ! f.ok( f.input.value ) );
				}
			);
			f.input.addEventListener(
				'input',
				function () {
					if ( ! f.msg.hidden && f.ok( f.input.value ) ) {
						show( f, false );
					}
				}
			);
		}
	);
	form.addEventListener(
		'submit',
		function () {
			fields.forEach(
				function (f) {
					show( f, ! f.ok( f.input.value ) );
				}
			);
		}
	);
})();

/* Footer, Services list (2026-12-01): if one item of a row wraps to 2 lines and its neighbour is 1 line, the neighbour is broken into 2 lines too
   (a line break before its last word; one-word items stay). Only a <br> is added: the text of every link stays exactly as it is (the original text is kept
   in data-ds-t and restored before each measuring, so a resize or a font load starts clean). Runs after load, after the fonts, and on resize. */
(function () {
	'use strict';
	var list = document.querySelector( '.dsh-footer__col:nth-child(3) ul' );
	if ( ! list ) {
		return;
	}
	var links = [].slice.call( list.querySelectorAll( 'li > a' ) );
	if ( links.length < 2 ) {
		return;
	}
	links.forEach( function ( a ) {
		a.setAttribute( 'data-ds-t', a.textContent );
	} );
	var lines = function ( a ) {
		var r = document.createRange(), tops = [];
		r.selectNodeContents( a );
		[].slice.call( r.getClientRects() ).forEach( function ( q ) {
			var t = Math.round( q.top );
			if ( q.width > 0 && tops.indexOf( t ) < 0 ) {
				tops.push( t );
			}
		} );
		return tops.length;
	};
	var run = function () {
		links.forEach( function ( a ) {
			if ( a.querySelector( 'br' ) ) {
				a.textContent = a.getAttribute( 'data-ds-t' );
			}
		} );
		if ( window.getComputedStyle( list ).display !== 'grid' || window.getComputedStyle( list ).gridTemplateColumns.split( ' ' ).length < 2 ) {
			return;
		}
		for ( var i = 0; i + 1 < links.length; i += 2 ) {
			var x = links[ i ], y = links[ i + 1 ], lx = lines( x ), ly = lines( y ), s = null;
			if ( lx === 1 && ly >= 2 ) {
				s = x;
			} else if ( ly === 1 && lx >= 2 ) {
				s = y;
			}
			if ( ! s ) {
				continue;
			}
			var t = s.getAttribute( 'data-ds-t' ), k = t.lastIndexOf( ' ' );
			if ( k < 0 ) {
				continue;
			}
			s.textContent = t.slice( 0, k + 1 );
			s.appendChild( document.createElement( 'br' ) );
			s.appendChild( document.createTextNode( t.slice( k + 1 ) ) );
		}
	};
	var raf = 0, again = function () {
		cancelAnimationFrame( raf );
		raf = requestAnimationFrame( run );
	};
	/* No run() here: measuring while the page is still loading would force an early layout. It runs after load and after the fonts (next frame). */
	window.addEventListener( 'load', again );
	window.addEventListener( 'resize', again );
	if ( document.fonts && document.fonts.ready ) {
		document.fonts.ready.then( again );
	}
} )();

/* Industries hub, "At a glance" card (2026-12-01, 2026-12-07): each small more / less button (Clients row, Stack row) opens / closes the box it controls
   in that row only. The state is aria-expanded on the button plus a class on the box wrapper (CSS animates it). Works with mouse, touch and keyboard (a real button). */
(function () {
	'use strict';
	var btns = document.querySelectorAll( '.it-gr-view' );
	Array.prototype.forEach.call( btns, function ( btn ) {
		var box = document.getElementById( btn.getAttribute( 'aria-controls' ) );
		if ( ! box ) {
			return;
		}
		btn.addEventListener( 'click', function () {
			var open = btn.getAttribute( 'aria-expanded' ) !== 'true';
			btn.setAttribute( 'aria-expanded', open ? 'true' : 'false' );
			box.classList.toggle( 'is-open', open );
			btn.textContent = btn.getAttribute( open ? 'data-label-open' : 'data-label-closed' ) || btn.textContent;
		} );
	} );
})();

/* Project logo loops (2026-12-07, one routine for all): every box with data-logo-rot (the hero card logo, the logo of a tile footer, the
   logo + name unit of a "How we start" card) shows its children one after the other, every 2 seconds. The children are stacked in one box
   (CSS), so the box never changes size. One box with one child never moves. Reduced motion: the first child stays and nothing runs. */
(function () {
	'use strict';
	var boxes = document.querySelectorAll( '[data-logo-rot]' );
	if ( ! boxes.length || ( window.matchMedia && window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches ) ) {
		return;
	}
	var loops = [];
	Array.prototype.forEach.call( boxes, function ( box ) {
		if ( box.children.length > 1 ) {
			loops.push( { box: box, i: 0 } );
		}
	} );
	if ( ! loops.length ) {
		return;
	}
	setInterval( function () {
		loops.forEach( function ( l ) {
			var kids = l.box.children;
			kids[ l.i ].classList.remove( 'on' );
			l.i = ( l.i + 1 ) % kids.length;
			kids[ l.i ].classList.add( 'on' );
		} );
	}, parseInt( boxes[ 0 ].getAttribute( 'data-logo-rot' ), 10 ) || 2000 );
})();
