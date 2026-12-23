/* ========================================================================
 * Bootstrap: button.js v3.4.4
 * https://getbootstrap.com/docs/3.4/javascript/#buttons
 * ========================================================================
 * Copyright 2011-2019 Twitter, Inc.
 * Licensed under MIT (https://github.com/twbs/bootstrap/blob/v3-dev/LICENSE)
 * ======================================================================== */


+function ($) {
  'use strict';

  var uriAttrs = [
    'background',
    'cite',
    'href',
    'itemtype',
    'longdesc',
    'poster',
    'src',
    'xlink:href'
  ]

  var ARIA_ATTRIBUTE_PATTERN = /^aria-[\w-]*$/i

  var DefaultWhitelist = {
    '*': ['class', 'dir', 'id', 'lang', 'role', ARIA_ATTRIBUTE_PATTERN],
    a: ['target', 'href', 'title', 'rel'],
    area: [],
    b: [],
    br: [],
    col: [],
    code: [],
    div: [],
    em: [],
    hr: [],
    h1: [],
    h2: [],
    h3: [],
    h4: [],
    h5: [],
    h6: [],
    i: [],
    img: ['src', 'alt', 'title', 'width', 'height'],
    li: [],
    ol: [],
    p: [],
    pre: [],
    s: [],
    small: [],
    span: [],
    sub: [],
    sup: [],
    strong: [],
    u: [],
    ul: []
  }

  var SAFE_URL_PATTERN = /^(?:(?:https?|mailto|ftp|tel|file):|[^&:/?#]*(?:[/?#]|$))/i
  var DATA_URL_PATTERN = /^data:(?:image\/(?:bmp|gif|jpeg|jpg|png|tiff|webp)|video\/(?:mpeg|mp4|ogg|webm)|audio\/(?:mp3|oga|ogg|opus));base64,[a-z0-9+/]+=*$/i

  var NativeDOMParser = window.DOMParser
  var nodeNameDescriptor = Object.getOwnPropertyDescriptor && window.Node && Object.getOwnPropertyDescriptor(window.Node.prototype, 'nodeName')
  var parentNodeDescriptor = Object.getOwnPropertyDescriptor && window.Node && Object.getOwnPropertyDescriptor(window.Node.prototype, 'parentNode')
  var attributesDescriptor = Object.getOwnPropertyDescriptor && window.Element && Object.getOwnPropertyDescriptor(window.Element.prototype, 'attributes')
  var attrNameDescriptor = Object.getOwnPropertyDescriptor && window.Attr && Object.getOwnPropertyDescriptor(window.Attr.prototype, 'name')
  var attrValueDescriptor = Object.getOwnPropertyDescriptor && window.Attr && Object.getOwnPropertyDescriptor(window.Attr.prototype, 'value')
  var nativeRemoveChild = window.Node && window.Node.prototype.removeChild
  var nativeRemoveAttribute = window.Element && window.Element.prototype.removeAttribute

  function getNodeName(el) {
    var name = nodeNameDescriptor && nodeNameDescriptor.get ? nodeNameDescriptor.get.call(el) : el.nodeName
    return String(name).toLowerCase()
  }

  function getParentNode(el) {
    return parentNodeDescriptor && parentNodeDescriptor.get ? parentNodeDescriptor.get.call(el) : el.parentNode
  }

  function getAttributes(el) {
    return attributesDescriptor && attributesDescriptor.get ? attributesDescriptor.get.call(el) : el.attributes
  }

  function getAttrName(attr) {
    var name = attrNameDescriptor && attrNameDescriptor.get ? attrNameDescriptor.get.call(attr) : attr.nodeName
    return String(name).toLowerCase()
  }

  function getAttrValue(attr) {
    var value = attrValueDescriptor && attrValueDescriptor.get ? attrValueDescriptor.get.call(attr) : attr.nodeValue
    return value == null ? '' : String(value)
  }

  function allowedAttribute(attr, allowedAttributeList) {
    var attrName = getAttrName(attr)

    if ($.inArray(attrName, allowedAttributeList) !== -1) {
      if ($.inArray(attrName, uriAttrs) !== -1) {
        var attrValue = getAttrValue(attr)
        return Boolean(attrValue.match(SAFE_URL_PATTERN) || attrValue.match(DATA_URL_PATTERN))
      }

      return true
    }

    var regExp = $(allowedAttributeList).filter(function (index, value) {
      return value instanceof RegExp
    })

    for (var i = 0, l = regExp.length; i < l; i++) {
      if (attrName.match(regExp[i])) {
        return true
      }
    }

    return false
  }

  function sanitizeHtml(unsafeHtml) {
    if (unsafeHtml == null) {
      return ''
    }

    if (typeof unsafeHtml !== 'string') {
      unsafeHtml = String(unsafeHtml)
    }

    if (unsafeHtml.length === 0) {
      return unsafeHtml
    }

    var createdDocument
    if (typeof NativeDOMParser === 'function') {
      createdDocument = new NativeDOMParser().parseFromString(unsafeHtml, 'text/html')
    } else if (document.implementation && typeof document.implementation.createHTMLDocument === 'function') {
      createdDocument = document.implementation.createHTMLDocument('sanitization')
      createdDocument.body.innerHTML = unsafeHtml
    } else {
      return ''
    }

    if (!createdDocument || !createdDocument.body) {
      return ''
    }

    var whitelistKeys = Object.keys(DefaultWhitelist)
    var elements = [].slice.call(createdDocument.body.querySelectorAll('*'))

    for (var i = 0, len = elements.length; i < len; i++) {
      var el = elements[i]
      var elName = getNodeName(el)

      if ($.inArray(elName, whitelistKeys) === -1) {
        var parent = getParentNode(el)
        if (parent) {
          nativeRemoveChild.call(parent, el)
        }

        continue
      }

      var attributeList = [].slice.call(getAttributes(el))
      var ownGlobalAttrs = Object.prototype.hasOwnProperty.call(DefaultWhitelist, '*') && DefaultWhitelist['*'] ? DefaultWhitelist['*'] : []
      var ownElementAttrs = Object.prototype.hasOwnProperty.call(DefaultWhitelist, elName) && DefaultWhitelist[elName] ? DefaultWhitelist[elName] : []
      var whitelistedAttributes = [].concat(ownGlobalAttrs, ownElementAttrs)

      for (var j = 0, len2 = attributeList.length; j < len2; j++) {
        if (!allowedAttribute(attributeList[j], whitelistedAttributes)) {
          nativeRemoveAttribute.call(el, getAttrName(attributeList[j]))
        }
      }
    }

    return createdDocument.body.innerHTML
  }

  // BUTTON PUBLIC CLASS DEFINITION
  // ==============================

  var Button = function (element, options) {
    this.$element  = $(element)
    this.options   = $.extend({}, Button.DEFAULTS, options)
    this.isLoading = false
  }

  Button.VERSION  = '3.4.4'

  Button.DEFAULTS = {
    loadingText: 'loading...'
  }

  Button.prototype.setState = function (state) {
    var d    = 'disabled'
    var $el  = this.$element
    var val  = $el.is('input') ? 'val' : 'html'
    var data = $el.data()

    state += 'Text'

    if (data.resetText == null) $el.data('resetText', $el[val]())

    // push to event loop to allow forms to submit
    setTimeout($.proxy(function () {
      var text = data[state] == null ? this.options[state] : data[state]
      if (val === 'html') {
        text = sanitizeHtml(text)
      }
      $el[val](text)

      if (state == 'loadingText') {
        this.isLoading = true
        $el.addClass(d).attr(d, d).prop(d, true)
      } else if (this.isLoading) {
        this.isLoading = false
        $el.removeClass(d).removeAttr(d).prop(d, false)
      }
    }, this), 0)
  }

  Button.prototype.toggle = function () {
    var changed = true
    var $parent = this.$element.closest('[data-toggle="buttons"]')

    if ($parent.length) {
      var $input = this.$element.find('input')
      if ($input.prop('type') == 'radio') {
        if ($input.prop('checked')) changed = false
        $parent.find('.active').removeClass('active')
        this.$element.addClass('active')
      } else if ($input.prop('type') == 'checkbox') {
        if (($input.prop('checked')) !== this.$element.hasClass('active')) changed = false
        this.$element.toggleClass('active')
      }
      $input.prop('checked', this.$element.hasClass('active'))
      if (changed) $input.trigger('change')
    } else {
      this.$element.attr('aria-pressed', !this.$element.hasClass('active'))
      this.$element.toggleClass('active')
    }
  }


  // BUTTON PLUGIN DEFINITION
  // ========================

  function Plugin(option) {
    return this.each(function () {
      var $this   = $(this)
      var data    = $this.data('bs.button')
      var options = typeof option == 'object' && option

      if (!data) $this.data('bs.button', (data = new Button(this, options)))

      if (option == 'toggle') data.toggle()
      else if (option) data.setState(option)
    })
  }

  var old = $.fn.button

  $.fn.button             = Plugin
  $.fn.button.Constructor = Button


  // BUTTON NO CONFLICT
  // ==================

  $.fn.button.noConflict = function () {
    $.fn.button = old
    return this
  }


  // BUTTON DATA-API
  // ===============

  $(document)
    .on('click.bs.button.data-api', '[data-toggle^="button"]', function (e) {
      var $btn = $(e.target).closest('.btn')
      Plugin.call($btn, 'toggle')
      if (!($(e.target).is('input[type="radio"], input[type="checkbox"]'))) {
        // Prevent double click on radios, and the double selections (so cancellation) on checkboxes
        e.preventDefault()
        // The target component still receive the focus
        if ($btn.is('input,button')) $btn.trigger('focus')
        else $btn.find('input:visible,button:visible').first().trigger('focus')
      }
    })
    .on('focus.bs.button.data-api blur.bs.button.data-api', '[data-toggle^="button"]', function (e) {
      $(e.target).closest('.btn').toggleClass('focus', /^focus(in)?$/.test(e.type))
    })

}(jQuery);
