/* jshint esversion: 6 */
/**
 * 麺 あかざわ 公式ランディングページ - メインスクリプト
 * 
 * 主な機能:
 * 1. スマートフォン用ハンバーガーメニューの制御
 * 2. スクロール時のヘッダー装飾（影の付与）
 * 3. スクロール駆動アニメーション非対応ブラウザ向けの代替処理（IntersectionObserver）
 */

document.addEventListener('DOMContentLoaded', () => {

  // ==========================================================================
  // 1. スマートフォン用ハンバーガーメニューの制御
  // ==========================================================================
  const menuToggle = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  const menuOverlay = document.getElementById('menu-overlay');
  
  // モバイルメニュー内の全リンク（クリックした時にメニューを自動で閉じる用）
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-item a');

  /**
   * メニューを開閉する関数
   */
  function toggleMenu() {
    const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
    
    // ボタンの「開閉中」状態を表す属性を更新（スクリーンリーダー用）
    menuToggle.setAttribute('aria-expanded', !isExpanded);
    
    // ドロワーメニューの「非表示」状態を表す属性を更新
    mobileNav.setAttribute('aria-hidden', isExpanded);

    // CSSの装飾を適用するための active クラスの切り替え
    menuToggle.classList.toggle('active');
    mobileNav.classList.toggle('active');
    menuOverlay.classList.toggle('active');

    // メニューが開いているときは背後のメイン画面をスクロールできないようにする
    if (!isExpanded) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }

  /**
   * メニューを強制的に閉じる関数
   */
  function closeMenu() {
    menuToggle.setAttribute('aria-expanded', 'false');
    mobileNav.setAttribute('aria-hidden', 'true');
    menuToggle.classList.remove('active');
    mobileNav.classList.remove('active');
    menuOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  // ボタンやオーバーレイ（背景の暗幕）クリック時に開閉イベントを紐付け
  menuToggle.addEventListener('click', toggleMenu);
  menuOverlay.addEventListener('click', closeMenu);

  // メニュー内のリンクをクリックした時、ページ内スクロールを行いつつメニューを閉じる
  mobileNavLinks.forEach(link => {
    link.addEventListener('click', closeMenu);
  });


  // ==========================================================================
  // 2. スクロール時のヘッダー装飾
  // ==========================================================================
  const siteHeader = document.getElementById('site-header');

  window.addEventListener('scroll', () => {
    // スクロール量が20ピクセルを超えたら scrolled クラスを付与して影をつける
    if (window.scrollY > 20) {
      siteHeader.classList.add('scrolled');
    } else {
      siteHeader.classList.remove('scrolled');
    }
  });


  // ==========================================================================
  // 3. スクロール駆動アニメーション非対応ブラウザ向けの代替処理（フォールバック）
  // ==========================================================================
  
  // ブラウザが CSS のスクロール駆動アニメーション（animation-timeline）に対応しているか検出
  const supportsCSSScrollAnimation = CSS.supports('(animation-timeline: view()) and (animation-range: entry)');

  if (!supportsCSSScrollAnimation) {
    console.log('[麺 あかざわ LP] CSSスクロールアニメーション非対応のブラウザです。JSで代替処理を実行します。');

    // 監視対象となる「スクロールで浮かび上がらせる」要素をすべて取得
    const revealItems = document.querySelectorAll('.reveal-item');

    // IntersectionObserver（交差監視オブザーバー）の設定
    const observerOptions = {
      root: null,         // 基準にする領域：nullの場合はブラウザのビューポート（画面）
      rootMargin: '0px 0px -10% 0px', // 画面の下端から少し手前（10%内側）に入ったタイミングで検知
      threshold: 0.1      // 対象要素が10%見えたらトリガー
    };

    /**
     * 要素が画面に入った際に実行されるコールバック関数
     */
    const observerCallback = (entries, observer) => {
      entries.forEach(entry => {
        // 要素が画面領域に入った場合
        if (entry.isIntersecting) {
          // JSアニメーション用のクラスを付与（CSSでフェードインを制御）
          entry.target.classList.add('is-visible');
          // 一度表示されたら、何度もアニメーションしないよう監視を解除
          observer.unobserve(entry.target);
        }
      });
    };

    // 監視を実行するインスタンスを作成
    const observer = new IntersectionObserver(observerCallback, observerOptions);

    // 各要素の監視を開始
    revealItems.forEach(item => {
      observer.observe(item);
    });
  }

});
